/* ================= Foundation lab F2 · Ratio, Proportion & Percentage =================
   For Class 11 Ch 2 (time & work, speed), 13 (interest), 14 (GST, bills) and Class 12 Ch 1 (alligation, boats,
   pipes, races), Ch 9 (CAGR, depreciation); also Accountancy (GST, depreciation) and Economics (index numbers,
   elasticity). Built on kit.js + fnd.js. Every generator returns its inputs in p (with a kind); tests/testF02.py
   recomputes every answer from p independently. */
/* options are written with the right answer first; show them in a random order (try-its, readiness check) */
const mixQ = t => { const o = shuffle(t.opts.map((x, i) => [x, i])); return {...t, opts:o.map(x => x[0]), a:o.findIndex(x => x[1] === t.a)}; };
const tryM = t => tryIt(mixQ(t));

const RF = LAB.render, AF = LAB.after;
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const simp = arr => { const g = arr.reduce(gcd); return arr.map(v => v / g); };
const rt = arr => arr.join(' : ');
const near = (x, y) => Math.abs(x - y) < 1e-9 * Math.max(1, Math.abs(y));
const mon = x => near(x, Math.round(x)) ? rs(x, 0) : rs(x, 2);           // ₹1,250 or ₹1,250.50
const p2 = x => fmt(x, 2) + '%';
const sgp = x => (x > 0 ? '+' : x < 0 ? M : '') + fmt(Math.abs(x), 2) + '%';
const sg2 = x => x < 0 ? M + fmt(-x, 2) : fmt(x, 2);
const mult = r => fmt(1 + r / 100, 4);                                      // +20% → 1.2
const COLS = ['var(--a1)', 'var(--a2)', 'var(--a3)'];
const stat = (label, val, cls = '') => `<div class="stat ${cls}"><span>${label}</span><b>${val}</b></div>`;
/* a ratio typed as 3:4, 3 : 4 : 5 or "3 to 4" */
function ratioParts(v){
  const s = String(v).replace(/[−–]/g, '-').replace(/ to /gi, ':').replace(/∶/g, ':').replace(/\s/g, '');
  if (!s.includes(':')) return null; const u = s.split(':').map(parseAns); return u.every(x => isFinite(x)) ? u : null;
}
/* simplest = whole numbers with no common factor (the form exams ask for); otherwise any equivalent ratio */
const chkRatio = (target, simplest = true) => v => {
  if (!String(v).trim()) return 'blank'; const u = ratioParts(v); if (!u || u.length !== target.length) return 'no';
  if (simplest){ const t = simp(target); return u.every((x, i) => x === t[i]) ? 'ok' : 'no'; }
  if (u[0] === 0) return 'no';
  return u.every((x, i) => near(x * target[0], target[i] * u[0])) ? 'ok' : 'no';
};

/* =========================================================================================
   0 · START
   ========================================================================================= */
RF.start = () => `
<section class="panel">
 <div class="eyebrow">Foundation lab · Class 11 Ch 2, 13, 14 · Class 12 Ch 1, 9 · Accountancy · Economics</div>
 <h2>Three ideas, a dozen chapters</h2>
 <p class="lede">Ratios, percentages and rates turn up in almost every commerce chapter. Marks are lost on the same few slips every year. Here are three real ones:</p>
 <div class="story">
  <div><span class="k">CLASS 11 · CH 14</span><b>Kavya pays ₹1,180 for a jacket, including 18% GST.</b><span> She writes the tax as 18% of 1,180 = ₹212.40. But 18% was charged on the price <i>before</i> tax: 1,180 × 18/118 = ₹180.</span><span class="note">Tool: Section 5 (GST-inclusive prices).</span></div>
  <div><span class="k">CLASS 11 · CH 2</span><b>A does a job in 10 days and B in 15.</b><span> Sam adds the days and says 25 days together, which is longer than A alone. Add the <i>rates</i> instead: 1/10 + 1/15 = 1/6 of the job a day, so 6 days.</span><span class="note">Tool: Section 7 (work and pipes).</span></div>
  <div><span class="k">CLASS 12 · CH 1</span><b>Rahul mixes rice at ₹40/kg and ₹55/kg to sell at ₹45/kg.</b><span> He guesses 1 : 1. The mean is nearer ₹40, so more of the cheap rice is needed: (55 − 45) : (45 − 40) = 2 : 1.</span><span class="note">Tool: Section 8 (alligation).</span></div>
 </div>
 ${bigIdea('A <b>ratio</b> compares parts. A <b>percentage</b> is a ratio out of 100. A <b>rate</b> is a ratio with units (per hour, per day, per year). One habit makes them all easy: turn every change into a <b>multiplier</b>. A 20% rise is × 1.2, an 18% tax is × 1.18, a 10% fall is × 0.9.')}
</section>
<section class="panel"><h3>Readiness check: where should you start?</h3>${readyBox()}</section>
<section class="panel"><h3>How to use this lab</h3><ol class="clean" style="list-style:decimal">
 <li>Take the <b>readiness check</b> above. Do the sections marked <b>Revise</b> first, then go through the rest in order.</li>
 <li>In every section, play with the <b>playground</b> until the rule feels obvious. Then answer the <b>Try it</b> question before you look.</li>
 <li>Each section ends with an endless <b>drill</b>. A streak of 5 puts a ★ next to the section in the menu.</li>
 <li><b>Section 11</b> shows where each tool turns up in your chapters (Applied Maths, Accountancy and Economics), with links to the Notes and the chapter labs.</li>
 <li>Finish with the <b>Exam questions</b> (steps revealed one at a time) and the <b>Quiz</b>. Aim for 9/10.</li></ol></section>
<section class="panel"><h3>Your progress</h3><p class="note">Saved in this browser. Click a card to open the section.</p>${progressCards()}</section>`;

/* =========================================================================================
   1 · RATIOS
   ========================================================================================= */
RF.ratio = () => `
<section class="panel">${secHead('ratio', 'A ratio says how many parts of one thing go with how many parts of another. Draw it as a bar of equal parts and every ratio question becomes counting.')}
 ${bigIdea('a : b means "for every a of the first there are b of the second". There are <b>a + b parts</b> in all, so <b>one part = total ÷ (a + b)</b>. Multiplying or dividing every term by the same number gives the same ratio; that is how you simplify.')}
 <div class="ctrl" id="raC">
  <label>A <input type="range" id="raA" min="1" max="9" value="2"><span class="val" id="raAv"></span></label>
  <label>B <input type="range" id="raB" min="1" max="9" value="3"><span class="val" id="raBv"></span></label>
  <label>C <input type="range" id="raK" min="0" max="9" value="0"><span class="val" id="raKv"></span></label>
  <label>Total ₹ <input type="number" id="raT" value="1200" min="1" step="1"></label></div>
 <div id="raOut" style="display:flex;flex-direction:column;gap:10px"></div></section>
<section class="panel"><h3>Joining two ratios: make the shared term equal</h3>
 <p class="lede">A : B and B : C use different-sized parts for B. Scale both so B is the same number (the LCM), then read off A : B : C.</p>
 <div class="ctrl" id="cbC">${['A', 'B', 'B', 'C'].map((l, i) => `<label>${i < 2 ? 'A : B' : 'B : C'} · ${l} <input type="range" id="cb${i}" min="1" max="9" value="${[2, 3, 4, 5][i]}"><span class="val" id="cb${i}v"></span></label>`).join('')}</div>
 <div id="cbOut"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Divide ₹600 between A and B in the ratio 2 : 3. A gets', opts:['₹240', '₹300', '₹400', '₹200'], a:0, why:'There are 2 + 3 = 5 parts, so one part = 600 ÷ 5 = ₹120. A has 2 parts = ₹240 (and B has ₹360).'})}
 ${tryM({q:'0.4 : 1.2 in its simplest form is', opts:['1 : 3', '4 : 12', '2 : 6', '1 : 0.3'], a:0, why:'Multiply by 10 to clear the decimals (4 : 12), then divide by 4: 1 : 3. The other options are equal ratios, but not in the simplest form.'})}
 ${tryM({q:'Boys : girls = 2 : 3. What fraction of the class are boys?', opts:['2/5', '2/3', '3/5', '1/2'], a:0, why:'There are 5 parts and the boys have 2 of them, so 2/5. Writing 2/3 compares boys with girls, not boys with the whole class.'})}
 ${drillBox('ratio')}
 ${traps(['Put both quantities in the <b>same unit</b> first: 45 minutes : 2 hours = 45 : 120 = 3 : 8.', 'a : b gives the fractions a/(a + b) and b/(a + b). The fraction a/b compares the parts with each other, not a part with the total.', 'Adding the same number to both terms <b>changes</b> the ratio: 1 : 2 is not 6 : 7.', 'Order matters: A : B = 2 : 3 means B : A = 3 : 2.'])}</section>`;
function barModel(parts, total){
  const n = parts.reduce((s, x) => s + x, 0), W = 520, pad = 6, w = (W - 2 * pad) / n, unit = total / n; let g = '', x = pad;
  parts.forEach((p, i) => { const x0 = x;
    for (let k = 0; k < p; k++){ g += `<rect x="${x + 1}" y="26" width="${w - 2}" height="34" rx="4" style="fill:color-mix(in srgb,${COLS[i]} 22%,var(--paper));stroke:${COLS[i]};stroke-width:1.5"/>`; if (w > 46) g += `<text x="${x + w / 2}" y="48" text-anchor="middle" style="font-size:11px">${fmt(unit, 2)}</text>`; x += w; }
    if (p * w > 54) g += `<text x="${x0 + p * w / 2}" y="80" text-anchor="middle" style="fill:${COLS[i]};font-weight:600">${'ABC'[i]} = ${fmt(unit * p, 2)}</text>`; });
  g += `<text x="${W / 2}" y="16" text-anchor="middle">total ${fmt(total, 2)} = ${n} equal parts</text>`;
  return `<svg class="area" viewBox="0 0 ${W} 90" role="img" aria-label="bar model" style="max-width:${W}px">${g}</svg>`;
}
AF.ratio = () => {
  const draw = () => {
    const a = +$('#raA').value, b = +$('#raB').value, c = +$('#raK').value, T = Math.max(1, +$('#raT').value || 1);
    $('#raAv').textContent = a; $('#raBv').textContent = b; $('#raKv').textContent = c || 'off';
    const parts = c ? [a, b, c] : [a, b], n = parts.reduce((s, x) => s + x, 0), u = T / n, s = simp(parts);
    $('#raOut').innerHTML = barModel(parts, T) + `<div class="stats-row">${stat('Ratio', rt(parts))}${stat('Simplest form', rt(s), 'acc')}${stat('Parts in all', n)}${stat('One part', mon(u))}</div>
     <div class="hist">${parts.map((p, i) => `<div><b>${'ABC'[i]}</b> = ${p} × ${mon(u)} = <b>${mon(p * u)}</b> <span class="why">(${p}/${n} of the total = ${fmt(p / n * 100, 2)}%)</span></div>`).join('')}
     <div class="why">Check: ${parts.map(p => mon(p * u)).join(' + ')} = ${mon(T)} ✓</div></div>`;
  };
  $$('#raC input').forEach(e => e.oninput = draw); draw();
  const cb = () => {
    const [p, q, r, s] = [0, 1, 2, 3].map(i => +$('#cb' + i).value); [0, 1, 2, 3].forEach(i => $('#cb' + i + 'v').textContent = [p, q, r, s][i]);
    const L = q * r / gcd(q, r), m1 = L / q, m2 = L / r, res = [p * m1, L, s * m2], sm = simp(res);
    $('#cbOut').innerHTML = `<div class="hist"><div>A : B = ${p} : ${q} and B : C = ${r} : ${s}</div>
     <div>LCM of the two B terms (${q} and ${r}) = <b>${L}</b></div>
     <div>A : B = ${p} × ${m1} : ${q} × ${m1} = ${p * m1} : ${L} <span class="why">(× ${m1})</span></div>
     <div>B : C = ${r} × ${m2} : ${s} × ${m2} = ${L} : ${s * m2} <span class="why">(× ${m2})</span></div>
     <div>A : B : C = <b>${rt(res)}</b>${rt(sm) !== rt(res) ? ` = <b>${rt(sm)}</b>` : ''} <span class="why">and so A : C = ${rt(simp([res[0], res[2]]))}</span></div></div>`;
  };
  $$('#cbC input').forEach(e => e.oninput = cb); cb();
};

/* =========================================================================================
   2 · PROPORTION & THE UNITARY METHOD
   ========================================================================================= */
RF.prop = () => `
<section class="panel">${secHead('prop', 'Two quantities are in proportion when one decides the other in a fixed way. First decide which way: more of one gives more, or less, of the other?')}
 ${bigIdea('<b>Direct</b>: y ÷ x stays the same (double x, double y); the graph is a straight line through the origin. <b>Inverse</b>: x × y stays the same (double x, halve y); the graph is a curve. The <b>unitary method</b> finds the value for one, then for as many as you need.')}
 <div class="ctrl" id="ppC"><label>Type <select id="ppT"><option value="d">Direct: cost of pens</option><option value="i">Inverse: workers and days</option></select></label>
  <label>constant k <input type="range" id="ppK" min="2" max="24" value="12"><span class="val" id="ppKv"></span></label>
  <label>x <input type="range" id="ppX" min="1" max="12" value="4"><span class="val" id="ppXv"></span></label></div>
 <div class="grid2" style="align-items:start"><div id="ppG"></div><div id="ppOut"></div></div></section>
<section class="panel"><h3>Unitary method, step by step</h3>
 <div class="ctrl" id="umC"><label>Situation <select id="umT"><option value="d">Direct: n₁ items cost ₹C, what do n₂ cost?</option><option value="i">Inverse: n₁ workers take D days, what about n₂?</option></select></label>
  <label>n₁ <input type="range" id="umA" min="1" max="20" value="6"><span class="val" id="umAv"></span></label>
  <label>₹C or D <input type="number" id="umC0" value="90" min="1"></label>
  <label>n₂ <input type="range" id="umB" min="1" max="20" value="10"><span class="val" id="umBv"></span></label></div>
 <div id="umOut"></div>
 <div class="calc" style="margin-top:10px"><span class="lbl">Proportion words</span><div class="hist">
  <div>a : b = c : d means a/b = c/d, so <b>ad = bc</b> (cross-multiply).</div>
  <div>Fourth proportional of a, b, c: a : b = c : x ⇒ <b>x = bc/a</b>.</div>
  <div>Third proportional of a, b: a : b = b : x ⇒ <b>x = b²/a</b>.</div>
  <div>Mean proportional of a, b: a : x = x : b ⇒ <b>x = √(ab)</b>.</div></div></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'8 workers build a wall in 15 days. How many days would 12 workers take, working at the same rate?', opts:['10', '22.5', '20', '12'], a:0, why:'More workers means fewer days: inverse proportion. The job is 8 × 15 = 120 worker-days, so 12 workers need 120 ÷ 12 = 10 days.'})}
 ${tryM({q:'If x : 6 = 10 : 15, then x = ?', opts:['4', '9', '25', '2.5'], a:0, why:'Cross-multiply: 15x = 60, so x = 4. Check: 4/6 = 2/3 = 10/15 ✓.'})}
 ${tryM({q:'The mean proportional of 4 and 25 is', opts:['10', '14.5', '100', '21'], a:0, why:'x² = 4 × 25 = 100, so x = 10. Check: 4 : 10 = 10 : 25 (both 2/5).'})}
 ${drillBox('prop')}
 ${traps(['Decide direct or inverse <b>before</b> you calculate: more workers, fewer days; more speed, less time.', 'In man-days questions every factor counts: men × days × hours per day stays the same for the same job.', 'The mean proportional is √(ab), not (a + b)/2.', 'Keep the units the same on both sides of a proportion (minutes with minutes, ₹ with ₹).'])}</section>`;
AF.prop = () => {
  const draw = () => {
    const T = $('#ppT').value, k = +$('#ppK').value, x = +$('#ppX').value; $('#ppKv').textContent = k; $('#ppXv').textContent = x;
    const f = T === 'd' ? (t => k * t) : (t => k / t), y = f(x), ymax = T === 'd' ? k * 12 : k * 2;
    const P = plane({x0:0, x1:12, y0:0, y1:ymax, step:2, stepY:niceTicks(0, ymax, 6)[1] - niceTicks(0, ymax, 6)[0], W:460, H:320, id:'pp'});
    if (T === 'd') P.fn(f, 'var(--a1)'); else P.fn(t => t < 0.45 ? NaN : f(t), 'var(--a2)');
    P.pt(x, y, 'var(--accent)', `(${x}, ${fmt(y, 2)})`);
    $('#ppG').innerHTML = P.svg(T === 'd' ? 'straight line through the origin' : 'inverse curve');
    const xs = [1, 2, 3, 4, 6, 12];
    $('#ppOut').innerHTML = (T === 'd' ? `<p>Pens cost ₹${k} each. Cost y = ${k}x.</p>` : `<p>The job needs ${k} worker-days. Days y = ${k}/x.</p>`) +
      table(['x', 'y', T === 'd' ? 'y ÷ x' : 'x × y'], xs.map(t => [t, fmt(f(t), 2), fmt(T === 'd' ? f(t) / t : f(t) * t, 2)]), {rowCls:i => xs[i] === x ? 'hl' : ''}) +
      `<div class="tip">${T === 'd' ? `y ÷ x is always <b>${k}</b>: direct proportion. Double x and y doubles.` : `x × y is always <b>${k}</b>: inverse proportion. Double x and y halves.`}</div>`;
  };
  $$('#ppC input, #ppC select').forEach(e => e.oninput = draw); draw();
  const um = () => {
    const T = $('#umT').value, a = +$('#umA').value, b = +$('#umB').value, C = Math.max(1, +$('#umC0').value || 1); $('#umAv').textContent = a; $('#umBv').textContent = b;
    $('#umOut').innerHTML = T === 'd'
      ? `<div class="hist"><div>${a} items cost ${mon(C)}.</div><div>1 item costs ${mon(C)} ÷ ${a} = <b>${mon(C / a)}</b> <span class="why">(fewer items, less money: divide)</span></div><div>${b} items cost ${b} × ${mon(C / a)} = <b>${mon(b * C / a)}</b> <span class="why">(more items, more money: multiply)</span></div></div>`
      : `<div class="hist"><div>${a} workers take ${fmt(C, 2)} days.</div><div>1 worker takes ${a} × ${fmt(C, 2)} = <b>${fmt(a * C, 2)} days</b> <span class="why">(fewer workers, more days: multiply)</span></div><div>${b} workers take ${fmt(a * C, 2)} ÷ ${b} = <b>${fmt(a * C / b, 2)} days</b> <span class="why">(more workers, fewer days: divide)</span></div></div>`;
  };
  $$('#umC input, #umC select').forEach(e => e.oninput = um); um();
};

/* =========================================================================================
   3 · PERCENTAGES
   ========================================================================================= */
RF.pct = () => `
<section class="panel">${secHead('pct', 'Per cent means "per hundred". A percentage is just a fraction with 100 at the bottom, so you can switch freely between %, fraction and decimal.')}
 ${bigIdea('Three questions cover nearly everything. <b>x% of y</b> = x/100 × y. <b>a as a % of b</b> = a/b × 100. <b>Find the whole</b>: if x% of it is a, the whole is a × 100/x. Always ask: <b>per cent of what?</b> That "what" is the base.')}
 <div class="ctrl" id="pcC"><label>p% <input type="range" id="pcP" min="0" max="100" step="0.5" value="37.5"><span class="val" id="pcPv"></span></label>
  <label>of y = <input type="number" id="pcY" value="640" min="0"></label></div>
 <div class="grid2" style="align-items:start"><div id="pcG"></div><div id="pcOut"></div></div></section>
<section class="panel"><h3>Fractions worth knowing by heart</h3>
 ${table(['Fraction', 'Percentage', 'Decimal', 'Use it like this'], [['1/2', '50%', '0.5', '50% of 86 = 43'], ['1/4', '25%', '0.25', '25% of 360 = 90'], ['3/4', '75%', '0.75', '75% of 80 = 60'], ['1/5', '20%', '0.2', '20% of 45 = 9'], ['1/8', '12.5%', '0.125', '12.5% of 640 = 80'], ['3/8', '37.5%', '0.375', '37.5% of 640 = 240'], ['1/3', '33⅓%', '0.333…', '33⅓% of 120 = 40'], ['2/3', '66⅔%', '0.666…', '66⅔% of 90 = 60'], ['1/6', '16⅔%', '0.1666…', '16⅔% of 300 = 50'], ['1/10', '10%', '0.1', '10% of 2,350 = 235'], ['1/20', '5%', '0.05', '5% of 1,600 = 80'], ['1/40', '2.5%', '0.025', '2.5% of 4,000 = 100']], {firstTxt:true})}
 <p class="note">A handy swap: x% of y = y% of x. So 8% of 50 = 50% of 8 = 4.</p></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'What is 12.5% of 640?', opts:['80', '8', '64', '800'], a:0, why:'12.5% = 1/8, and 640 ÷ 8 = 80.'})}
 ${tryM({q:'15 is what per cent of 60?', opts:['25%', '15%', '4%', '45%'], a:0, why:'15/60 × 100 = 25%. The base is 60 (the number after "of").'})}
 ${tryM({q:'A rate rises from 5% to 6%. By how much has it risen?', opts:['1 percentage point, which is a 20% rise', '1%', '6%', '5 percentage points'], a:0, why:'6 − 5 = 1 percentage point. As a percentage change: 1/5 × 100 = 20%. Newspapers mix these two up all the time.'})}
 ${drillBox('pct')}
 ${traps(['Always use the right base: "a as a % of b" divides by b.', 'Percentage points (6% − 5% = 1 point) are not the same as a percentage change (1/5 = 20%).', '33⅓% is 1/3 exactly; 33% is only close. Keep the fraction when a question asks for an exact answer.', 'To find the whole from a part, divide by the percentage: if 30% is 45, the whole is 45 × 100/30 = 150, not 45 × 30/100.'])}</section>`;
AF.pct = () => {
  const draw = () => {
    const p = +$('#pcP').value, y = +$('#pcY').value || 0; $('#pcPv').textContent = fmt(p, 1) + '%';
    let g = ''; const s = 26;
    for (let i = 0; i < 100; i++){ const r = Math.floor(i / 10), c = i % 10, fill = Math.max(0, Math.min(1, p - i));
      g += `<rect x="${c * s + 2}" y="${r * s + 2}" width="${s - 3}" height="${s - 3}" rx="3" style="fill:var(--paper);stroke:var(--line)"/>`;
      if (fill > 0) g += `<rect x="${c * s + 2}" y="${r * s + 2}" width="${(s - 3) * fill}" height="${s - 3}" rx="3" style="fill:var(--a1);opacity:.75"/>`; }
    const f = toFrac(p / 100, 1000);
    $('#pcG').innerHTML = `<svg class="area" viewBox="0 0 264 264" role="img" aria-label="hundred square" style="max-width:264px">${g}</svg>`;
    $('#pcOut').innerHTML = `<div class="stats-row">${stat('Percentage', fmt(p, 2) + '%', 'a1')}${stat('Fraction', f ? (f.d === 1 ? f.n : `${f.n}/${f.d}`) : '—')}${stat('Decimal', fmt(p / 100, 4))}</div>
      <div class="hist" style="margin-top:8px"><div>${fmt(p, 2)}% of ${fmt(y, 2)} = ${fmt(p, 2)}/100 × ${fmt(y, 2)} = <b>${fmt(p * y / 100, 4)}</b></div>
      <div class="why">${fmt(p, 2)} squares out of 100 are shaded. The fraction ${f && f.d > 1 ? `${f.n}/${f.d}` : ''} says the same thing in lowest terms.</div>
      <div>${fmt(p * y / 100, 4)} as a % of ${fmt(y, 2)} = ${fmt(p * y / 100, 4)}/${fmt(y, 2)} × 100 = <b>${fmt(p, 2)}%</b> <span class="why">(the reverse question)</span></div></div>`;
  };
  $$('#pcC input').forEach(e => e.oninput = draw); draw();
};

/* =========================================================================================
   4 · PERCENTAGE CHANGE
   ========================================================================================= */
RF.pchg = () => `
<section class="panel">${secHead('pchg', 'A percentage change always compares the change with the value you started from. Write each change as a multiplier and chains of changes become one multiplication.')}
 ${bigIdea('<b>% change = change ÷ original × 100</b>. A rise of r% multiplies by (1 + r/100); a fall of r% multiplies by (1 − r/100). Successive changes <b>multiply</b>, they do not add: +a% then +b% is a net change of <b>a + b + ab/100</b> per cent. To go back to the original, <b>divide</b> by the multiplier.')}
 <div class="ctrl" id="chC"><label>Start ₹ <input type="number" id="chV" value="1000" min="1"></label>
  ${[1, 2, 3].map(i => `<label>change ${i} <input type="range" id="ch${i}" min="-50" max="50" value="${[20, -20, 0][i - 1]}"><span class="val" id="ch${i}v"></span></label>`).join('')}</div>
 <div id="chOut" style="display:flex;flex-direction:column;gap:10px"></div></section>
<section class="panel"><h3>Going backwards: find the original</h3>
 <div class="ctrl" id="rvC"><label>Final value ₹ <input type="number" id="rvF" value="500" min="1"></label>
  <label>after a change of <input type="range" id="rvR" min="-60" max="100" value="25"><span class="val" id="rvRv"></span></label></div>
 <div id="rvOut"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'A price rises by 20%, then falls by 20%. Overall it has', opts:['fallen by 4%', 'not changed', 'risen by 4%', 'fallen by 2%'], a:0, why:'1.2 × 0.8 = 0.96, so it ends at 96% of the start: a 4% fall. The 20% fall is taken from a bigger number than the 20% rise.'})}
 ${tryM({q:'After a 25% rise the price is ₹500. The old price was', opts:['₹400', '₹375', '₹625', '₹475'], a:0, why:'Old × 1.25 = 500, so old = 500 ÷ 1.25 = ₹400. Taking 25% off ₹500 (₹375) is wrong: the 25% was of the old price.'})}
 ${tryM({q:'"Sales increased by 200%" means sales became', opts:['3 times as much', '2 times as much', '200 times as much', '1.2 times as much'], a:0, why:'+200% is a multiplier of 1 + 2 = 3. "Doubled" is only a 100% increase.'})}
 ${drillBox('pchg')}
 ${traps(['The base is the <b>original</b> value. From 80 to 100 is +25%; from 100 to 80 is −20%.', 'Successive changes multiply: +10% then +10% is +21%, not +20%.', 'To undo a rise of r%, you need a fall of r/(100 + r) × 100 per cent (a 25% rise is undone by a 20% fall).', 'To find the price before a change, divide by the multiplier; do not apply the same percentage to the new price.'])}</section>`;
AF.pchg = () => {
  const draw = () => {
    const V = Math.max(1, +$('#chV').value || 1), rs_ = [1, 2, 3].map(i => +$('#ch' + i).value); rs_.forEach((r, i) => $('#ch' + (i + 1) + 'v').textContent = sgp(r));
    const vals = [V]; rs_.forEach(r => vals.push(vals[vals.length - 1] * (1 + r / 100)));
    const net = (vals[3] / V - 1) * 100, add = rs_.reduce((s, x) => s + x, 0), mx = Math.max(...vals), W = 520, bw = 92;
    let g = ''; vals.forEach((v, i) => { const h = v / mx * 150, x = 20 + i * 128;
      g += `<rect x="${x}" y="${175 - h}" width="${bw}" height="${h}" rx="5" style="fill:color-mix(in srgb,${i ? 'var(--a2)' : 'var(--a1)'} 30%,var(--paper));stroke:${i ? 'var(--a2)' : 'var(--a1)'}"/><text x="${x + bw / 2}" y="${168 - h}" text-anchor="middle">${fmt(v, 2)}</text><text x="${x + bw / 2}" y="194" text-anchor="middle" style="fill:var(--muted)">${i ? 'after ' + sgp(rs_[i - 1]) : 'start'}</text>`; });
    $('#chOut').innerHTML = `<svg class="area" viewBox="0 0 ${W} 200" role="img" aria-label="values after each change" style="max-width:${W}px">${g}</svg>
     <div class="formula"><span class="f">multipliers: ${rs_.map(mult).join(' × ')} = ${fmt(vals[3] / V, 6)}</span></div>
     <div class="stats-row">${stat('Final value', fmt(vals[3], 2))}${stat('Net change', sgp(net), 'acc')}${stat('Just adding the %', sgp(add) + (near(add, net) ? ' ✓' : ' ✗'))}</div>
     <p class="note">Adding the percentages works only when at most one change is non-zero. Each later change is a percentage of a different (new) value.</p>`;
  };
  $$('#chC input').forEach(e => e.oninput = draw); draw();
  const rv = () => {
    const F_ = Math.max(1, +$('#rvF').value || 1), r = +$('#rvR').value; $('#rvRv').textContent = sgp(r);
    const m = 1 + r / 100, O = F_ / m, wrong = F_ * (1 - r / 100), undo = (1 / m - 1) * 100;
    $('#rvOut').innerHTML = `<div class="hist"><div>original × ${fmt(m, 4)} = ${mon(F_)}</div><div>original = ${mon(F_)} ÷ ${fmt(m, 4)} = <b>${mon(O)}</b></div>
     <div class="why">Check: ${mon(O)} ${r >= 0 ? '+' : M} ${fmt(Math.abs(r), 2)}% of it = ${mon(O * m)} ✓</div></div>
     ${r ? `<div class="trap">Wrong way: taking ${fmt(Math.abs(r), 2)}% ${r > 0 ? 'off' : 'onto'} ${mon(F_)} gives ${mon(wrong)}. The percentage belonged to the original, not to ${mon(F_)}.</div>
     <p class="note">To get back from ${mon(F_)} to ${mon(O)} you need a change of <b>${sgp(undo)}</b>, not ${sgp(-r)}.</p>` : ''}`;
  };
  $$('#rvC input').forEach(e => e.oninput = rv); rv();
};

/* =========================================================================================
   5 · PROFIT, LOSS, DISCOUNT & GST
   ========================================================================================= */
const GSTR = [0, 5, 18, 40];
RF.money = () => `
<section class="panel">${secHead('money', 'Shop maths is a chain of percentages. The only question each time is: per cent of which price?')}
 ${bigIdea('<b>Profit and loss %</b> are on the <b>cost price</b>. <b>Discount %</b> is on the <b>marked (list) price</b>. <b>GST %</b> is on the price after discount (the <b>taxable value</b>). Inside a GST-inclusive price P at rate r%, the tax is <b>P × r/(100 + r)</b>.')}
 <div class="ctrl" id="mnC"><label>Cost price ₹ <input type="number" id="mnCP" value="800" min="1"></label>
  <label>mark-up <input type="range" id="mnU" min="0" max="100" value="25"><span class="val" id="mnUv"></span></label>
  <label>discount <input type="range" id="mnD" min="0" max="60" value="10"><span class="val" id="mnDv"></span></label>
  <label>GST <select id="mnG">${GSTR.map(r => `<option ${r === 18 ? 'selected' : ''}>${r}</option>`).join('')}</select>%</label>
  <label>supply <select id="mnS"><option value="intra">within the state (CGST + SGST)</option><option value="inter">to another state (IGST)</option></select></label></div>
 <div id="mnOut" style="display:flex;flex-direction:column;gap:10px"></div>
 <p class="note">GST rates since 22 September 2025: mainly 5% and 18%, with 40% for luxury and sin goods (older books also use 12% and 28%). The method is the same for any rate.</p></section>
<section class="panel"><h3>Inside a tax-inclusive price</h3>
 <div class="ctrl" id="incC"><label>Price paid ₹ <input type="number" id="incP" value="1180" min="1"></label><label>GST <select id="incR">${GSTR.slice(1).map(r => `<option ${r === 18 ? 'selected' : ''}>${r}</option>`).join('')}</select>%</label></div>
 <div id="incOut"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Marked price ₹2,000, discount 15%. The selling price is', opts:['₹1,700', '₹1,850', '₹1,985', '₹300'], a:0, why:'15% of 2,000 = 300, so 2,000 − 300 = ₹1,700. In one step: 2,000 × 0.85.'})}
 ${tryM({q:'A price of ₹1,180 includes 18% GST. The GST is', opts:['₹180', '₹212.40', '₹118', '₹200'], a:0, why:'Taxable value × 1.18 = 1,180, so the taxable value is ₹1,000 and the GST is ₹180. Shortcut: 1,180 × 18/118.'})}
 ${tryM({q:'Two successive discounts of 20% and 10% equal a single discount of', opts:['28%', '30%', '32%', '25%'], a:0, why:'0.8 × 0.9 = 0.72, so you pay 72%: a 28% discount. The 10% is taken off an already-reduced price.'})}
 ${drillBox('money')}
 ${traps(['Profit % = profit ÷ <b>CP</b> × 100, not ÷ SP.', 'Discount is on the marked price; profit is on the cost price. A shop can give a discount and still make a profit.', 'GST is charged on the price <b>after</b> discount.', 'For a GST-inclusive price, the tax is P × r/(100 + r), not r% of P.', 'Within a state the GST splits half-and-half into CGST and SGST; between states it is all IGST.'])}</section>`;
AF.money = () => {
  const draw = () => {
    const CP = Math.max(1, +$('#mnCP').value || 1), u = +$('#mnU').value, d = +$('#mnD').value, r = +$('#mnG').value, intra = $('#mnS').value === 'intra';
    $('#mnUv').textContent = u + '%'; $('#mnDv').textContent = d + '%';
    const MP = CP * (1 + u / 100), SP = MP * (1 - d / 100), tax = SP * r / 100, inv = SP + tax, pr = SP - CP, prp = pr / CP * 100;
    $('#mnOut').innerHTML = `<div class="mach"><span class="st">CP ${mon(CP)}</span><span class="ar">→ × ${mult(u)} →</span><span class="st">MP ${mon(MP)}</span><span class="ar">→ × ${mult(-d)} →</span><span class="st v">SP ${mon(SP)}</span><span class="ar">→ × ${mult(r)} →</span><span class="st">Invoice ${mon(inv)}</span></div>
     <div class="stats-row">${stat(pr >= 0 ? 'Profit' : 'Loss', mon(Math.abs(pr)), pr >= 0 ? 'a2' : 'a1')}${stat(pr >= 0 ? 'Profit % (on CP)' : 'Loss % (on CP)', p2(Math.abs(prp)))}${stat('Discount', mon(MP - SP))}${stat('GST', mon(tax), 'a3')}</div>
     <div class="hist"><div>Discount ${d}% of MP = ${d}/100 × ${mon(MP)} = ${mon(MP - SP)}</div>
      <div>${pr >= 0 ? 'Profit' : 'Loss'} % = ${mon(Math.abs(pr))} ÷ ${mon(CP)} × 100 = <b>${p2(Math.abs(prp))}</b> <span class="why">(on the cost price)</span></div>
      <div>GST ${r}% of the taxable value ${mon(SP)} = <b>${mon(tax)}</b>${r ? (intra ? ` = CGST ${mon(tax / 2)} + SGST ${mon(tax / 2)}` : ' (all IGST)') : ''}</div>
      <div>The buyer pays ${mon(SP)} + ${mon(tax)} = <b>${mon(inv)}</b>. The GST is collected for the government; it is not part of the shop’s profit.</div></div>`;
  };
  $$('#mnC input, #mnC select').forEach(e => e.oninput = draw); draw();
  const inc = () => {
    const P = Math.max(1, +$('#incP').value || 1), r = +$('#incR').value, base = P * 100 / (100 + r), tax = P - base;
    $('#incOut').innerHTML = `<div class="hist"><div>taxable value × ${mult(r)} = ${mon(P)}</div><div>taxable value = ${mon(P)} ÷ ${mult(r)} = <b>${mon(base)}</b></div>
      <div>GST = ${mon(P)} − ${mon(base)} = <b>${mon(tax)}</b> <span class="why">(or ${mon(P)} × ${r}/${100 + r})</span></div></div>
      <div class="trap">Wrong way: ${r}% of ${mon(P)} = ${mon(P * r / 100)}. That charges tax on the tax.</div>`;
  };
  $$('#incC input, #incC select').forEach(e => e.oninput = inc); inc();
};

/* =========================================================================================
   6 · SPEED, DISTANCE & TIME
   ========================================================================================= */
RF.rate = () => `
<section class="panel">${secHead('rate', 'Speed is a rate: distance per unit of time. Relative speed, trains and boats are the same rate with one twist each.')}
 ${bigIdea('<b>D = S × T</b>. Change km/h to m/s with <b>× 5/18</b> (and back with × 18/5). <b>Average speed = total distance ÷ total time</b>, not the average of the speeds. Moving towards each other, speeds <b>add</b>; one chasing the other, speeds <b>subtract</b>. A boat goes <b>b + s</b> downstream and <b>b − s</b> upstream.')}
 <div class="ctrl" id="tkC"><label>Mode <select id="tkM"><option value="opp">towards each other</option><option value="same">one chases the other</option></select></label>
  <label>gap (km) <input type="range" id="tkD" min="10" max="300" step="10" value="120"><span class="val" id="tkDv"></span></label>
  <label>speed A (km/h) <input type="range" id="tkA" min="10" max="100" step="5" value="50"><span class="val" id="tkAv"></span></label>
  <label>speed B (km/h) <input type="range" id="tkB" min="5" max="100" step="5" value="30"><span class="val" id="tkBv"></span></label>
  <label>time (h) <input type="range" id="tkT" min="0" max="100" value="60"><span class="val" id="tkTv"></span></label></div>
 <div id="tkOut" style="display:flex;flex-direction:column;gap:10px"></div></section>
<section class="panel"><h3>Average speed for a there-and-back trip</h3>
 <div class="ctrl" id="avC"><label>going (km/h) <input type="range" id="avA" min="10" max="120" step="5" value="40"><span class="val" id="avAv"></span></label>
  <label>returning (km/h) <input type="range" id="avB" min="10" max="120" step="5" value="60"><span class="val" id="avBv"></span></label></div>
 <div id="avOut"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'You drive to a town at 40 km/h and come back at 60 km/h. Your average speed is', opts:['48 km/h', '50 km/h', '45 km/h', '52 km/h'], a:0, why:'Take the distance as 120 km each way: 3 h + 2 h = 5 h for 240 km, so 48 km/h. You spend longer at the slow speed, so the average is below 50.'})}
 ${tryM({q:'72 km/h in m/s is', opts:['20 m/s', '25 m/s', '259.2 m/s', '7.2 m/s'], a:0, why:'72 × 5/18 = 20. (72 km = 72,000 m and 1 h = 3,600 s; 72,000 ÷ 3,600 = 20.)'})}
 ${tryM({q:'A 150 m train at 54 km/h passes a 250 m platform in', opts:['26⅔ s', '10 s', '16⅔ s', '7.4 s'], a:0, why:'54 km/h = 15 m/s. The train must cover its own length plus the platform: 400 m ÷ 15 = 26⅔ s.'})}
 ${drillBox('rate')}
 ${traps(['Mixing units: put km/h with hours and m/s with seconds before you divide.', 'A train passing a platform covers <b>its own length + the platform</b>; passing a pole or a person, just its own length.', 'Average speed over equal distances is 2ab/(a + b), not (a + b)/2.', 'Boats: still-water speed = ½(downstream + upstream); stream speed = ½(downstream − upstream).'])}</section>`;
AF.rate = () => {
  const draw = () => {
    const mode = $('#tkM').value, D = +$('#tkD').value, a = +$('#tkA').value, b = +$('#tkB').value;
    $('#tkDv').textContent = D; $('#tkAv').textContent = a; $('#tkBv').textContent = b;
    const rel = mode === 'opp' ? a + b : a - b, tm = rel > 0 ? D / rel : Infinity, tMax = isFinite(tm) ? tm * 1.25 : 5, t = +$('#tkT').value / 100 * tMax;
    $('#tkTv').textContent = fmt(t, 2);
    const xa = a * t, xb = mode === 'opp' ? D - b * t : D + b * t, hi = mode === 'opp' ? D : Math.max(D + b * tMax, a * tMax), W = 520, X = v => 20 + Math.max(0, Math.min(hi, v)) / hi * (W - 40);
    const met = isFinite(tm) && t >= tm - 1e-9;
    const g = `<line x1="20" y1="50" x2="${W - 20}" y2="50" style="stroke:var(--line);stroke-width:6;stroke-linecap:round"/>
      <circle cx="${X(xa)}" cy="50" r="10" style="fill:var(--a1)"/><text x="${X(xa)}" y="30" text-anchor="middle" style="fill:var(--a1);font-weight:600">A</text>
      <circle cx="${X(xb)}" cy="50" r="10" style="fill:var(--a2)"/><text x="${X(xb)}" y="82" text-anchor="middle" style="fill:var(--a2);font-weight:600">B</text>
      <text x="20" y="100" style="fill:var(--muted)">0 km</text><text x="${W - 20}" y="100" text-anchor="end" style="fill:var(--muted)">${fmt(hi, 0)} km</text>`;
    $('#tkOut').innerHTML = `<svg class="area" viewBox="0 0 ${W} 106" role="img" aria-label="track" style="max-width:${W}px">${g}</svg>
     <div class="stats-row">${stat('Relative speed', `${fmt(rel, 2)} km/h`, 'acc')}${stat(mode === 'opp' ? 'They meet after' : 'A catches B after', isFinite(tm) ? fmt(tm, 2) + ' h' : 'never')}${stat('Gap now', fmt(met ? 0 : Math.abs(xb - xa), 2) + ' km')}</div>
     <div class="hist"><div>${mode === 'opp' ? `Moving towards each other, the gap closes at ${a} + ${b} = <b>${a + b} km/h</b>.` : `A gains on B at ${a} − ${b} = <b>${a - b} km/h</b>${a <= b ? ' (not at all: A is not faster)' : ''}.`}</div>
      ${isFinite(tm) ? `<div>Time = gap ÷ relative speed = ${D} ÷ ${rel} = <b>${fmt(tm, 2)} h</b>${met ? ' <span class="badge ok">met</span>' : ''}</div><div class="why">By then A has gone ${fmt(a * tm, 2)} km and B ${fmt(b * tm, 2)} km.</div>` : ''}</div>`;
  };
  $$('#tkC input, #tkC select').forEach(e => e.oninput = draw); draw();
  const av = () => {
    const a = +$('#avA').value, b = +$('#avB').value; $('#avAv').textContent = a; $('#avBv').textContent = b;
    const d = a * b / gcd(a, b), h = 2 * a * b / (a + b);
    $('#avOut').innerHTML = `<div class="hist"><div>Pick a handy distance each way: ${d} km (a multiple of both speeds).</div>
      <div>Time: ${d}/${a} + ${d}/${b} = ${fmt(d / a, 2)} + ${fmt(d / b, 2)} = ${fmt(d / a + d / b, 2)} h for ${2 * d} km.</div>
      <div>Average speed = ${2 * d} ÷ ${fmt(d / a + d / b, 2)} = <b>${fmt(h, 2)} km/h</b> = 2ab/(a + b)</div>
      <div class="why">The simple average (a + b)/2 = ${fmt((a + b) / 2, 2)} km/h ${a === b ? 'agrees only because the two speeds are equal.' : 'is too high: you spend more time at the slower speed.'}</div></div>`;
  };
  $$('#avC input').forEach(e => e.oninput = av); av();
};

/* =========================================================================================
   7 · WORK & PIPES
   ========================================================================================= */
RF.work = () => `
<section class="panel">${secHead('work', 'Time and work questions are rate questions in disguise. Turn every time into a rate, add the rates, and turn the total back into a time.')}
 ${bigIdea('A job done in n days means <b>1/n of the job per day</b>. Working together, <b>rates add</b>; a leak or an outlet pipe <b>subtracts</b>. Time = 1 ÷ combined rate. The <b>LCM trick</b>: call the whole job LCM(days) units, so every rate becomes a whole number of units a day.')}
 <div class="ctrl" id="wkC">${[['A', 'fills', 6], ['B', 'fills', 12], ['C', 'empties', 0]].map(([n, v, x], i) => `<label>Pipe ${n} ${v} in <input type="range" id="wk${i}" min="0" max="30" value="${x}"><span class="val" id="wk${i}v"></span></label>`).join('')}</div>
 <div class="grid2" style="align-items:start"><div id="wkG"></div><div id="wkOut"></div></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'A does a job in 10 days and B in 15 days. Working together they take', opts:['6 days', '12.5 days', '25 days', '5 days'], a:0, why:'1/10 + 1/15 = 3/30 + 2/30 = 5/30 = 1/6 of the job a day, so 6 days. Together must be quicker than either one alone.'})}
 ${tryM({q:'A pipe fills a tank in 4 h, but a leak empties it in 12 h. With both, the tank fills in', opts:['6 h', '8 h', '3 h', '16 h'], a:0, why:'1/4 − 1/12 = 3/12 − 1/12 = 2/12 = 1/6 of the tank an hour, so 6 h.'})}
 ${tryM({q:'A and B finish a job in 12 days; A alone takes 20 days. B alone takes', opts:['30 days', '8 days', '32 days', '16 days'], a:0, why:'B’s rate = 1/12 − 1/20 = 5/60 − 3/60 = 2/60 = 1/30, so 30 days.'})}
 ${drillBox('work')}
 ${traps(['Never add the times. Add the <b>rates</b> (fractions of the job per day).', 'An outlet or a leak has a negative rate.', 'Work left = 1 − work done. If A leaves after k days, find what is left first.', 'Wages are shared in the ratio of work done. Over the same days that is the ratio of their rates, 1/a : 1/b = b : a.'])}</section>`;
AF.work = () => {
  const draw = () => {
    const t = [0, 1, 2].map(i => +$('#wk' + i).value); t.forEach((x, i) => $('#wk' + i + 'v').textContent = x ? x + ' h' : 'off');
    const sgnr = [1, 1, -1], rate = t.reduce((s, x, i) => s + (x ? sgnr[i] / x : 0), 0);
    const L = t.filter(x => x).reduce((l, x) => l * x / gcd(l, x), 1), units = t.map((x, i) => x ? sgnr[i] * L / x : 0), net = units.reduce((s, x) => s + x, 0);
    const T = net > 0 ? L / net : Infinity, W = 260, H = 200;
    let g = `<rect x="70" y="10" width="120" height="${H - 20}" rx="6" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
    if (isFinite(T)){ const k = Math.min(Math.ceil(T - 1e-9), 30);
      g += `<rect x="72" y="12" width="116" height="${H - 24}" rx="4" style="fill:var(--a2);opacity:.22"/>`;
      for (let h = 1; h <= k; h++){ const f = Math.min(1, rate * h), y = 12 + (H - 24) * (1 - f);
        g += `<line x1="72" x2="188" y1="${y}" y2="${y}" style="stroke:var(--a2);stroke-dasharray:3 3"/>${k <= 12 ? `<text x="196" y="${y + 4}" style="font-size:10px">${h} h</text>` : ''}`; } }
    $('#wkG').innerHTML = `<svg class="area" viewBox="0 0 ${W} ${H}" role="img" aria-label="tank filling hour by hour" style="max-width:${W}px">${g}</svg><p class="note">Dashed lines: the water level after each hour.</p>`;
    if (!t.some(x => x)){ $('#wkOut').innerHTML = '<p>Switch on at least one pipe.</p>'; return; }
    $('#wkOut').innerHTML = table(['Pipe', 'Time alone', 'Rate per hour', `Units per hour (tank = ${L})`], t.map((x, i) => x ? ['ABC'[i], x + ' h', `${sgnr[i] < 0 ? M : '+'}1/${x}`, `${sgnr[i] < 0 ? M : '+'}${Math.abs(units[i])}`] : null).filter(Boolean), {firstTxt:true}) +
      `<div class="hist"><div>Net: ${units.filter(x => x).map(x => (x < 0 ? M : '+') + Math.abs(x)).join(' ')} = <b>${net} units per hour</b></div>
       ${net > 0 ? `<div>Time to fill = ${L} ÷ ${net} = <b>${fr(T)} h</b>${!Number.isInteger(T) ? ` ≈ ${fmt(T, 2)} h` : ''}</div>` : `<div class="trap">${net === 0 ? 'The outlet exactly balances the inlets: the level never changes.' : 'The outlet wins: a full tank would empty in ' + fr(L / -net) + ' h.'}</div>`}</div>`;
  };
  $$('#wkC input').forEach(e => e.oninput = draw); draw();
};

/* =========================================================================================
   8 · WEIGHTED AVERAGE & ALLIGATION
   ========================================================================================= */
RF.avg = () => `
<section class="panel">${secHead('avg', 'Mixing two things gives a value in between them, closer to the one you used more of. Alligation runs that idea backwards to find the mixing ratio.')}
 ${bigIdea('Weighted average m = (q₁c + q₂d) ÷ (q₁ + q₂). It is a <b>balance point</b>: q₁ × (m − c) = q₂ × (d − m). So <b>cheaper : dearer = (d − m) : (m − c)</b>. The quantities are in the inverse ratio of their distances from the mean. Water counts as price 0.')}
 <div class="ctrl" id="agC"><label>cheaper ₹c <input type="range" id="agC0" min="0" max="100" value="40"><span class="val" id="agCv"></span></label>
  <label>dearer ₹d <input type="range" id="agD" min="5" max="150" value="55"><span class="val" id="agDv"></span></label>
  <label>mean <input type="range" id="agM" min="0" max="1000" value="333"><span class="val" id="agMv"></span></label></div>
 <div id="agOut" style="display:flex;flex-direction:column;gap:10px"></div></section>
<section class="panel"><h3>Combined average of two groups</h3>
 <div class="ctrl" id="cgC"><label>group 1 size <input type="range" id="cgN1" min="1" max="60" value="20"><span class="val" id="cgN1v"></span></label>
  <label>its average <input type="range" id="cgA1" min="0" max="100" value="60"><span class="val" id="cgA1v"></span></label>
  <label>group 2 size <input type="range" id="cgN2" min="1" max="60" value="30"><span class="val" id="cgN2v"></span></label>
  <label>its average <input type="range" id="cgA2" min="0" max="100" value="70"><span class="val" id="cgA2v"></span></label></div>
 <div id="cgOut"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Tea at ₹200/kg and ₹300/kg is mixed in the ratio 3 : 2. The mixture costs', opts:['₹240/kg', '₹250/kg', '₹260/kg', '₹220/kg'], a:0, why:'(3 × 200 + 2 × 300) ÷ 5 = 1,200 ÷ 5 = ₹240. More of the cheap tea pulls the mean below 250.'})}
 ${tryM({q:'Class A has 20 students averaging 60, class B has 30 averaging 70. The combined average is', opts:['66', '65', '64', '68'], a:0, why:'(20 × 60 + 30 × 70) ÷ 50 = 3,300 ÷ 50 = 66. Simply averaging 60 and 70 ignores the sizes.'})}
 ${tryM({q:'In what ratio must water be mixed with milk costing ₹60 a litre to get a mixture worth ₹48 a litre (water : milk)?', opts:['1 : 4', '4 : 1', '1 : 5', '5 : 1'], a:0, why:'Water costs 0. Water : milk = (60 − 48) : (48 − 0) = 12 : 48 = 1 : 4.'})}
 ${drillBox('avg')}
 ${traps(['The average of two averages is wrong when the groups have different sizes; weight each by its size.', 'Alligation order: cheaper : dearer = (dearer − mean) : (mean − cheaper). Swapping them is the commonest slip.', 'The mean must lie between the two prices, otherwise no mixture can make it.', 'In dilution questions, water has price 0 (or concentration 0%).'])}</section>`;
AF.avg = () => {
  const draw = () => {
    const c = +$('#agC0').value; let d = +$('#agD').value; if (d <= c + 1){ d = c + 5; $('#agD').value = d; }
    const m = Math.round(c + (+$('#agM').value / 1000) * (d - c)); $('#agCv').textContent = c; $('#agDv').textContent = d; $('#agMv').textContent = '₹' + m;
    const W = 520, X = v => 40 + (v - c) / (d - c) * (W - 80), q = [d - m, m - c], s = (m > c && m < d) ? simp(q) : null;
    const r1 = s ? 8 + 18 * s[0] / Math.max(...s) : 8, r2 = s ? 8 + 18 * s[1] / Math.max(...s) : 8;
    const g = `<line x1="${X(c)}" y1="60" x2="${X(d)}" y2="60" style="stroke:var(--ink);stroke-width:3"/>
      <polygon points="${X(m)},64 ${X(m) - 12},92 ${X(m) + 12},92" style="fill:var(--accent)"/>
      <circle cx="${X(c)}" cy="${60 - r1}" r="${r1}" style="fill:var(--a1);opacity:.8"/><circle cx="${X(d)}" cy="${60 - r2}" r="${r2}" style="fill:var(--a2);opacity:.8"/>
      <text x="${X(c)}" y="112" text-anchor="middle">c = ${c}</text><text x="${X(d)}" y="112" text-anchor="middle">d = ${d}</text>${m > c + (d - c) * 0.12 && m < d - (d - c) * 0.12 ? `<text x="${X(m)}" y="112" text-anchor="middle" style="fill:var(--accent);font-weight:600">m = ${m}</text>` : ''}`;
    $('#agOut').innerHTML = `<svg class="area" viewBox="0 0 ${W} 120" role="img" aria-label="balance of two prices" style="max-width:${W}px">${g}</svg>
     ${s ? `<div class="formula"><span class="f">cheaper : dearer = (d − m) : (m − c)</span><span class="f">= (${d} − ${m}) : (${m} − ${c})</span><span class="f">= ${q[0]} : ${q[1]} = <b>${rt(s)}</b></span></div>
     <div class="hist"><div>Check with ${s[0]} kg at ₹${c} and ${s[1]} kg at ₹${d}: (${s[0]} × ${c} + ${s[1]} × ${d}) ÷ ${s[0] + s[1]} = ${s[0] * c + s[1] * d} ÷ ${s[0] + s[1]} = <b>₹${fmt((s[0] * c + s[1] * d) / (s[0] + s[1]), 2)}</b> ✓</div>
     <div class="why">The bigger ball has more weight, so the balance point sits nearer to it. Distances ${m - c} and ${d - m} are in the inverse ratio of the quantities.</div></div>` : '<div class="trap">Move the mean strictly between c and d: a mixture can never cost less than the cheaper or more than the dearer.</div>'}`;
  };
  $$('#agC input').forEach(e => e.oninput = draw); draw();
  const cg = () => {
    const ids = ['cgN1', 'cgA1', 'cgN2', 'cgA2'], [n1, a1, n2, a2] = ids.map(i => +$('#' + i).value); ids.forEach((i, k) => $('#' + i + 'v').textContent = [n1, a1, n2, a2][k]);
    const m = (n1 * a1 + n2 * a2) / (n1 + n2);
    $('#cgOut').innerHTML = `<div class="hist"><div>Total = ${n1} × ${a1} + ${n2} × ${a2} = ${n1 * a1 + n2 * a2}</div><div>Combined average = ${n1 * a1 + n2 * a2} ÷ ${n1 + n2} = <b>${fmt(m, 2)}</b></div>
     <div class="why">The plain average of ${a1} and ${a2} is ${fmt((a1 + a2) / 2, 2)}${n1 === n2 || a1 === a2 ? ', which agrees here only because the groups are the same size or have the same average.' : `; the real answer leans towards group ${n1 > n2 ? 1 : 2}, the bigger one.`}</div></div>`;
  };
  $$('#cgC input').forEach(e => e.oninput = cg); cg();
};

/* =========================================================================================
   9 · SIMPLE & COMPOUND GROWTH (INTEREST)
   ========================================================================================= */
RF.growth = () => `
<section class="panel">${secHead('growth', 'Simple growth adds the same amount every year. Compound growth multiplies by the same number every year, so it earns interest on interest.')}
 ${bigIdea('<b>SI = PRT/100</b> and the amount is P + SI: a straight line. <b>A = P(1 + r/100)ⁿ</b>: a curve that bends upwards. Compounding k times a year uses rate r/k per period for nk periods. The <b>effective rate</b> (1 + i/k)<sup>k</sup> − 1 tells you what that is worth per year.')}
 <div class="ctrl" id="grC"><label>P ₹ <input type="number" id="grP" value="10000" min="1"></label>
  <label>rate r% <input type="range" id="grR" min="1" max="30" step="0.5" value="10"><span class="val" id="grRv"></span></label>
  <label>years <input type="range" id="grN" min="1" max="20" value="10"><span class="val" id="grNv"></span></label>
  <label>compounded <select id="grK"><option value="1">yearly</option><option value="2">half-yearly</option><option value="4">quarterly</option><option value="12">monthly</option></select></label></div>
 <div id="grOut" style="display:flex;flex-direction:column;gap:10px"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'On ₹10,000 at 10% p.a. for 2 years, compound interest exceeds simple interest by', opts:['₹100', '₹0', ' ₹1,000', '₹210'], a:0, why:'SI = ₹2,000. CI = 10,000 × 1.21 − 10,000 = ₹2,100. The extra ₹100 is interest on the first year’s ₹1,000 interest: P(r/100)² = 10,000 × 0.01.'})}
 ${tryM({q:'Which pays more in a year?', opts:['11.8% compounded monthly', '12% compounded yearly', 'They are equal', 'It depends on P'], a:0, why:'(1 + 0.118/12)¹² − 1 = 12.49%, which beats 12%. More frequent compounding lifts the effective rate.'})}
 ${drillBox('growth')}
 ${traps(['The rate and the time must match: 8% p.a. for 6 months is 4%, not 8%.', 'Half-yearly compounding: halve the rate and double the number of periods.', 'CI is A − P. Many answers stop at A, the amount.', 'For 2 years, CI − SI = P(r/100)². For 3 years it is more: P(r/100)²(3 + r/100).'])}</section>`;
AF.growth = () => {
  const draw = () => {
    const P = Math.max(1, +$('#grP').value || 1), r = +$('#grR').value, n = +$('#grN').value, k = +$('#grK').value;
    $('#grRv').textContent = r + '%'; $('#grNv').textContent = n;
    const si = t => P * (1 + r * t / 100), ci = t => P * (1 + r / 100 / k) ** (k * t), eff = ((1 + r / 100 / k) ** k - 1) * 100;
    const pts = f => Array.from({length:n * 4 + 1}, (_, i) => [i / 4, f(i / 4)]);
    const rows = []; let o = P; for (let y = 1; y <= Math.min(n, 6); y++){ const c = ci(y); rows.push([y, mon(o), mon(c - o), mon(c), mon(si(y))]); o = c; }
    $('#grOut').innerHTML = lineChart([{pts:pts(si), color:'var(--a1)', label:'Simple'}, {pts:pts(ci), color:'var(--a2)', label:'Compound'}], {xl:'years', h:260, yfmt:v => fmt(v, 0)}) +
      `<div class="stats-row">${stat('Simple amount', mon(si(n)), 'a1')}${stat('Compound amount', mon(ci(n)), 'a2')}${stat('Extra from compounding', mon(ci(n) - si(n)))}${stat('Effective rate', p2(eff), 'acc')}</div>` +
      table(['Year', 'Opening', 'Interest this year', 'Closing (compound)', 'Simple amount'], rows) +
      `<p class="note">With compounding the interest grows every year because it is earned on a bigger balance. With simple interest it is ${mon(P * r / 100)} every year.${n > 6 ? ' The table shows the first 6 years.' : ''}</p>`;
  };
  $$('#grC input, #grC select').forEach(e => e.oninput = draw); draw();
};

/* =========================================================================================
   10 · GROWTH RATES, CAGR & DEPRECIATION
   ========================================================================================= */
RF.cagr = () => `
<section class="panel">${secHead('cagr', 'Going from a start value to an end value over n years, the steady yearly rate is the n-th root of the growth factor, minus 1.')}
 ${bigIdea('<b>CAGR = (EV/SV)<sup>1/n</sup> − 1</b>. It is not the total growth divided by the years. <b>Depreciation</b> is growth running backwards: the <b>straight-line</b> method takes the same amount off every year, (cost − scrap) ÷ life; the <b>written-down value</b> method takes the same percentage of the current book value.')}
 <div class="ctrl" id="cgrC"><label>start value ₹ <input type="number" id="cgS" value="1000" min="1"></label><label>end value ₹ <input type="number" id="cgE" value="1464.1" min="1"></label>
  <label>years n <input type="range" id="cgN" min="1" max="10" value="4"><span class="val" id="cgNv"></span></label></div>
 <div id="cgrOut"></div></section>
<section class="panel"><h3>Depreciation: straight line or written-down value?</h3>
 <div class="ctrl" id="dpC"><label>cost ₹ <input type="number" id="dpC0" value="100000" min="1"></label><label>scrap ₹ <input type="number" id="dpS" value="10000" min="0"></label>
  <label>life (years) <input type="range" id="dpN" min="2" max="12" value="6"><span class="val" id="dpNv"></span></label>
  <label>WDV rate <input type="range" id="dpR" min="5" max="40" value="20"><span class="val" id="dpRv"></span></label></div>
 <div id="dpOut"></div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'₹1,000 grows to ₹1,210 in 2 years. The CAGR is', opts:['10%', '10.5%', '21%', '11%'], a:0, why:'1,210/1,000 = 1.21 = 1.1², so the yearly factor is 1.1: 10%. Dividing the 21% total by 2 (10.5%) ignores compounding.'})}
 ${tryM({q:'A machine costs ₹50,000, its scrap value is ₹5,000 and its life is 9 years. Straight-line depreciation per year is', opts:['₹5,000', '₹5,555.56', '₹6,111.11', '₹4,500'], a:0, why:'(50,000 − 5,000) ÷ 9 = ₹5,000. The scrap value is subtracted first.'})}
 ${drillBox('cagr')}
 ${traps(['CAGR is the n-th root of EV/SV, minus 1. Total growth ÷ years is a different (simple) average.', 'Straight line: (cost − scrap) ÷ life, the same every year.', 'Written-down value: the rate applies to the <b>current book value</b>, so the charge falls every year and the value never reaches zero.', 'A fall of r% a year for n years multiplies by (1 − r/100)ⁿ, not (1 − nr/100).'])}</section>`;
AF.cagr = () => {
  const draw = () => {
    const SV = Math.max(0.01, +$('#cgS').value || 1), EV = Math.max(0.01, +$('#cgE').value || 1), n = +$('#cgN').value; $('#cgNv').textContent = n;
    const g = (EV / SV) ** (1 / n), c = (g - 1) * 100, simple = (EV / SV - 1) / n * 100;
    const rows = []; for (let y = 0; y <= n; y++) rows.push([y, mon(SV * g ** y)]);
    $('#cgrOut').innerHTML = `<div class="hist"><div>Growth factor = ${fmt(EV, 2)} ÷ ${fmt(SV, 2)} = ${fmt(EV / SV, 6)}</div>
      <div>Yearly factor = (${fmt(EV / SV, 6)})<sup>1/${n}</sup> = ${fmt(g, 6)}</div><div>CAGR = ${fmt(g, 6)} − 1 = <b>${p2(c)}</b></div></div>
      <div class="grid2" style="align-items:start"><div>${table(['Year', `Value at ${p2(c)} a year`], rows)}</div>
      <div><div class="stats-row">${stat('CAGR', p2(c), 'acc')}${stat('Total ÷ years', p2(simple), 'a1')}</div><p class="note">Growing at ${p2(c)} every year lands exactly on ${mon(EV)}. The simple average ${p2(simple)} would overshoot, because it ignores growth on growth.</p></div></div>`;
  };
  $$('#cgrC input').forEach(e => e.oninput = draw); draw();
  const dp = () => {
    const C = Math.max(1, +$('#dpC0').value || 1), S = Math.min(C, Math.max(0, +$('#dpS').value || 0)), n = +$('#dpN').value, r = +$('#dpR').value;
    $('#dpNv').textContent = n; $('#dpRv').textContent = r + '%';
    const slm = (C - S) / n, rows = []; let w = C;
    for (let y = 1; y <= n; y++){ const dW = w * r / 100; rows.push([y, mon(slm), mon(C - slm * y), mon(dW), mon(w - dW)]); w -= dW; }
    $('#dpOut').innerHTML = lineChart([{pts:Array.from({length:n + 1}, (_, y) => [y, C - slm * y]), color:'var(--a1)', label:'Straight line', dots:true}, {pts:Array.from({length:n + 1}, (_, y) => [y, C * (1 - r / 100) ** y]), color:'var(--a2)', label:'WDV', dots:true}], {xl:'years', h:240, xint:true, y0:0, yfmt:v => fmt(v, 0)}) +
      table(['Year', 'SLM charge', 'SLM book value', `WDV charge (${r}%)`, 'WDV book value'], rows) +
      `<p class="note">Straight line: (${mon(C)} − ${mon(S)}) ÷ ${n} = <b>${mon(slm)}</b> a year, ending at the scrap value. WDV: ${r}% of the falling book value; after ${n} years it is ${mon(C * (1 - r / 100) ** n)} = ${mon(C)} × ${fmt(1 - r / 100, 2)}<sup>${n}</sup>.</p>`;
  };
  $$('#dpC input').forEach(e => e.oninput = dp); dp();
};

/* =========================================================================================
   11 · BRIDGE TO THE CHAPTERS
   ========================================================================================= */
const BRIDGE = [
  {g:'Applied Maths · Class 11', ch:'Ch 2', t:'Numbers in day-to-day life', notes:'site/read/maths/ch02-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Daily_Life_Maths_Lab.html', uses:['work', 'rate', 'prop'],
   ex:'A does a job in 10 days, B in 15: 1/10 + 1/15 = 1/6, so together <b>6 days</b>. A 180 m train at 54 km/h (= 15 m/s) passes a pole in 180 ÷ 15 = <b>12 s</b>.'},
  {g:'Applied Maths · Class 11', ch:'Ch 13', t:'Interest & annuities', notes:'site/read/maths/ch13-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Interest_Annuities_Lab.html', uses:['growth', 'pchg'],
   ex:'₹20,000 at 8% p.a. compounded half-yearly for 1 year: 20,000 × 1.04² = <b>₹21,632</b>. The effective rate is 1.04² − 1 = <b>8.16%</b>.'},
  {g:'Applied Maths · Class 11', ch:'Ch 14', t:'Tax & utility bills', notes:'site/read/maths/ch14-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Tax_Utility_Bills_Lab.html', uses:['money', 'pct'],
   ex:'A bill of ₹4,720 includes 18% GST: taxable value = 4,720 × 100/118 = <b>₹4,000</b>, GST = ₹720 (CGST ₹360 + SGST ₹360 within the state).'},
  {g:'Applied Maths · Class 12', ch:'Ch 1', t:'Numbers, quantification & numerical applications', notes:'site/read/maths12/ch01-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Numbers_Numerical_Applications_Lab.html', uses:['avg', 'rate', 'work', 'ratio'],
   ex:'Rice at ₹40 and ₹55 a kg to make ₹45: (55 − 45) : (45 − 40) = <b>2 : 1</b>. A boat goes 20 km/h downstream and 12 km/h upstream: boat ½(20 + 12) = <b>16 km/h</b>, stream ½(20 − 12) = <b>4 km/h</b>.'},
  {g:'Applied Maths · Class 12', ch:'Ch 9', t:'Financial mathematics', notes:'site/read/maths12/ch09-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Financial_Mathematics_Lab.html', uses:['cagr', 'growth', 'pct'],
   ex:'₹1,000 grew to ₹1,464.10 in 4 years: CAGR = (1.4641)<sup>1/4</sup> − 1 = <b>10%</b>. A ₹1,00,000 machine with scrap ₹10,000 and a 6-year life: straight-line depreciation <b>₹15,000</b> a year.'},
  {g:'Accountancy & Economics · Class 11', ch:'Acc Ch 12', t:'Accounting for GST', notes:'site/read/acc/ch12-detail.html', lab:'CBSE-11/Accountancy/Labs/chapter-labs/Journal_GST_Lab.html', uses:['money'],
   ex:'Goods sold to another state for ₹50,000 + 18% IGST: the buyer owes <b>₹59,000</b>; ₹50,000 is sales and <b>₹9,000</b> is output IGST.'},
  {g:'Accountancy & Economics · Class 11', ch:'Acc Ch 15', t:'Depreciation', notes:'site/read/acc/ch15-detail.html', lab:'CBSE-11/Accountancy/Labs/chapter-labs/Depreciation_Provisions_Reserves_Lab.html', uses:['cagr', 'pct'],
   ex:'Machine ₹1,00,000 at 10% written-down value: year 1 ₹10,000, year 2 ₹9,000 (10% of ₹90,000), so the book value after 2 years is <b>₹81,000</b>.'},
  {g:'Accountancy & Economics · Class 11', ch:'Eco Ch 7', t:'Index numbers', notes:'site/read/eco11/ch07-detail.html', lab:null, uses:['pct', 'pchg'],
   ex:'A basket cost ₹800 in the base year and ₹1,000 now: simple aggregative price index = 1,000/800 × 100 = <b>125</b>, a 25% rise in prices.'},
  {g:'Accountancy & Economics · Class 11', ch:'Eco Ch 10', t:'Consumer behaviour (elasticity)', notes:'site/read/eco11/ch10-detail.html', lab:null, uses:['pchg', 'ratio'],
   ex:'Price rises from ₹10 to ₹12 (+20%) and demand falls from 100 to 90 units (−10%): price elasticity = 10% ÷ 20% = <b>0.5</b> (inelastic).'}];
RF.bridge = () => `
<section class="panel">${secHead('bridge', 'Where each tool turns up in your chapters, with a worked line from each one.')}
 ${bigIdea('The chapter teaches the new idea, and these tools carry out the steps. If a chapter step feels hard, check which tool it uses and practise that section here first.')}
 ${[...new Set(BRIDGE.map(b => b.g))].map(k => `<h3>${k}</h3><div class="bridge">${BRIDGE.filter(b => b.g === k).map(b => `<div><h3>${b.ch} · ${b.t}</h3><div class="ex">${b.ex}</div>
   <div class="uses"><span class="lbl">Tools:</span>${b.uses.map(u => `<button class="btn small" data-go="${u}">${FND.num[u]}. ${FND.title[u]}</button>`).join('')}</div>
   <div class="actions">${hubLink(b.notes, '📘 Notes')}${b.lab ? hubLink(b.lab, '🧪 Chapter lab') : ''}</div></div>`).join('')}</div>`).join('')}
 <p class="note">The links open the Study Hub notes and labs. Inside the combined lab hub they open in the whole window.</p></section>`;

/* =========================================================================================
   12 · EXAM QUESTIONS (try first, then reveal one step at a time)
   ========================================================================================= */
const TOPF = {ratio:'Ratios', prop:'Proportion', pct:'Percentages', pchg:'% change', money:'Profit, discount & GST', rate:'Speed & time', work:'Work & pipes', avg:'Averages & alligation', growth:'Interest', cagr:'CAGR & depreciation'};
const AR = '(a) Both A and R are true, and R is the correct explanation of A. (b) Both are true, but R is not the correct explanation of A. (c) A is true, R is false. (d) A is false, R is true.';
const S = (given, find, steps, ans, ansText, more = {}) => () => Object.assign({given, find, steps, ans, ansText}, more);
const EXF = [
  {id:'e1', topic:'ratio', src:'Exam style', q:'Write 2.5 : 0.75 : 1 in its simplest form.', tpl:S(['2.5 : 0.75 : 1'], 'the simplest form', ['Clear the decimals: multiply every term by 100 → 250 : 75 : 100.', 'HCF of 250, 75 and 100 is 25.', 'Divide by 25: 10 : 3 : 4', 'Answer: <b>10 : 3 : 4</b>'], NaN, '10 : 3 : 4', {check:chkRatio([10, 3, 4]), ph:'e.g. 10:3:4'})},
  {id:'e2', topic:'ratio', src:'Exam style', q:'₹7,200 is divided among A, B and C in the ratio 2 : 3 : 4. Find C’s share.', tpl:S(['₹7,200', 'A : B : C = 2 : 3 : 4'], 'C’s share', ['Total parts = 2 + 3 + 4 = 9', 'One part = 7,200 ÷ 9 = ₹800', 'C has 4 parts: 4 × 800', 'Answer: <b>₹3,200</b>'], 3200, '₹3,200')},
  {id:'e3', topic:'ratio', src:'Exam style', q:'If A : B = 3 : 4 and B : C = 6 : 5, find A : B : C.', tpl:S(['A : B = 3 : 4', 'B : C = 6 : 5'], 'A : B : C', ['Make the two B terms equal: LCM of 4 and 6 is 12.', 'A : B = 3 × 3 : 4 × 3 = 9 : 12', 'B : C = 6 × 2 : 5 × 2 = 12 : 10', 'Answer: <b>9 : 12 : 10</b>'], NaN, '9 : 12 : 10', {check:chkRatio([9, 12, 10]), ph:'A : B : C'})},
  {id:'e4', topic:'ratio', src:'Exam style', q:'Two numbers are in the ratio 5 : 7. If 6 is added to each, the ratio becomes 7 : 9. Find the numbers.', tpl:S(['numbers 5k and 7k', '(5k + 6) : (7k + 6) = 7 : 9'], 'the two numbers', ['Cross-multiply: 9(5k + 6) = 7(7k + 6)', '45k + 54 = 49k + 42 ⇒ 4k = 12 ⇒ k = 3', 'Numbers: 5 × 3 = 15 and 7 × 3 = 21. Check: 21 : 27 = 7 : 9 ✓', 'Answer: <b>15 and 21</b>'], NaN, '15, 21', {check:chkNums([15, 21], true), ph:'smaller, larger'})},
  {id:'e5', topic:'prop', src:'Exam style', q:'15 kg of rice cost ₹675. Find the cost of 22 kg.', tpl:S(['15 kg cost ₹675'], 'cost of 22 kg', ['More rice, more money: direct proportion.', '1 kg costs 675 ÷ 15 = ₹45', '22 kg cost 22 × 45', 'Answer: <b>₹990</b>'], 990, '₹990')},
  {id:'e6', topic:'prop', src:'Exam style', q:'12 men working 8 hours a day finish a job in 10 days. How many days will 16 men working 6 hours a day take?', tpl:S(['M₁ = 12, H₁ = 8, D₁ = 10', 'M₂ = 16, H₂ = 6'], 'D₂', ['The same job needs the same man-hours: M₁H₁D₁ = M₂H₂D₂.', '12 × 8 × 10 = 960 man-hours', 'D₂ = 960 ÷ (16 × 6) = 960 ÷ 96', 'Answer: <b>10 days</b>'], 10, '10 days')},
  {id:'e7', topic:'prop', src:'Exam style', q:'Find the fourth proportional to 4, 9 and 12.', tpl:S(['4 : 9 = 12 : x'], 'x', ['Cross-multiply: 4x = 9 × 12 = 108', 'x = 108 ÷ 4', 'Check: 4/9 = 12/27 ✓', 'Answer: <b>27</b>'], 27, '27')},
  {id:'e8', topic:'prop', src:'Assertion–Reason', q:`Assertion (A): If 6 taps fill a tank in 20 minutes, 4 such taps fill it in 30 minutes.<br>Reason (R): the number of taps and the time taken are in inverse proportion.<br><span class="note">${AR}</span>`, tpl:S(['A and R as given'], 'the correct option', ['R: more taps, less time, and taps × time stays the same. True.', 'A: 6 × 20 = 120 tap-minutes; 120 ÷ 4 = 30 minutes. True.', 'A is worked out using R, so R explains A.', 'Answer: <b>(a)</b>'], NaN, '(a)', {check:chkLetter('a'), ph:'a, b, c or d'})},
  {id:'e9', topic:'pct', src:'Exam style', q:'What is 37.5% of ₹2,400?', tpl:S(['37.5% of ₹2,400'], 'the amount', ['37.5% = 37.5/100 = 3/8', '3/8 × 2,400 = 3 × 300', 'Answer: <b>₹900</b>'], 900, '₹900')},
  {id:'e10', topic:'pct', src:'Case study', q:'In a district, 1,920 of the 2,400 students who took an exam passed. What percentage passed?', tpl:S(['passed 1,920', 'total 2,400'], 'the pass percentage', ['% = part ÷ whole × 100', '1,920 ÷ 2,400 = 0.8', 'Answer: <b>80%</b>'], 80, '80%')},
  {id:'e11', topic:'pct', src:'Exam style', q:'32% of a number is 80. Find the number.', tpl:S(['32% of N = 80'], 'N', ['0.32 × N = 80', 'N = 80 ÷ 0.32 = 80 × 100/32', 'Answer: <b>250</b>'], 250, '250')},
  {id:'e12', topic:'pct', src:'Assertion–Reason', q:`Assertion (A): 5% of 80 is equal to 80% of 5.<br>Reason (R): x% of y = xy/100 = y% of x.<br><span class="note">${AR}</span>`, tpl:S(['A and R as given'], 'the correct option', ['R: x% of y = x/100 × y = xy/100, and y% of x = yx/100. True.', 'A: 5% of 80 = 4 and 80% of 5 = 4. True.', 'A is a special case of R.', 'Answer: <b>(a)</b>'], NaN, '(a)', {check:chkLetter('a'), ph:'a, b, c or d'})},
  {id:'e13', topic:'pchg', src:'Exam style', q:'The price of petrol rises from ₹96 to ₹102 a litre. Find the percentage increase.', tpl:S(['old ₹96', 'new ₹102'], 'the % increase', ['Change = 102 − 96 = ₹6', '% increase = 6 ÷ 96 × 100 (divide by the old price)', 'Answer: <b>6.25%</b>'], 6.25, '6.25%')},
  {id:'e14', topic:'pchg', src:'Case study', q:'A town of 50,000 people grows by 10% in one year and then falls by 10% the next. Find the population after two years.', tpl:S(['P = 50,000', '+10%, then −10%'], 'the final population', ['Multipliers: 1.10 then 0.90', '50,000 × 1.1 × 0.9 = 50,000 × 0.99', 'Answer: <b>49,500</b> (a net fall of 1%)'], 49500, '49,500')},
  {id:'e15', topic:'pchg', src:'Exam style', q:'After a 12% fall, a share price is ₹440. What was it before the fall?', tpl:S(['new price ₹440', 'after a fall of 12%'], 'the old price', ['old × 0.88 = 440', 'old = 440 ÷ 0.88', 'Check: 12% of 500 = 60 and 500 − 60 = 440 ✓', 'Answer: <b>₹500</b>'], 500, '₹500')},
  {id:'e16', topic:'pchg', src:'Exam style', q:'A’s salary is 25% more than B’s. By what percentage is B’s salary less than A’s?', tpl:S(['A = 1.25 B'], 'how much less B is than A, in %', ['Take B = 100, so A = 125.', 'B is 25 less than A, and now the base is A = 125.', '25 ÷ 125 × 100 = 20', 'Answer: <b>20%</b>'], 20, '20%')},
  {id:'e17', topic:'money', src:'Exam style', q:'A trader buys a phone for ₹1,250 and sells it for ₹1,400. Find the profit per cent.', tpl:S(['CP = ₹1,250', 'SP = ₹1,400'], 'profit %', ['Profit = 1,400 − 1,250 = ₹150', 'Profit % = 150 ÷ 1,250 × 100 (on the cost price)', 'Answer: <b>12%</b>'], 12, '12%')},
  {id:'e18', topic:'money', src:'Exam style', q:'A jacket is marked ₹3,600. The shop gives successive discounts of 10% and 5%. Find the selling price.', tpl:S(['MP = ₹3,600', 'discounts 10%, then 5%'], 'SP', ['After 10% off: 3,600 × 0.9 = ₹3,240', 'After a further 5% off: 3,240 × 0.95 = ₹3,078', 'One discount of 14.5% gives the same (not 15%).', 'Answer: <b>₹3,078</b>'], 3078, '₹3,078')},
  {id:'e19', topic:'money', src:'Case study', q:'A dealer in Chennai sells goods with a taxable value of ₹24,000 to a customer in Chennai. GST is 18%. Find the CGST charged.', tpl:S(['taxable value ₹24,000', 'GST 18%, sale within Tamil Nadu'], 'CGST', ['Within one state, GST splits equally: CGST 9% + SGST 9%.', 'CGST = 9% of 24,000', 'Answer: <b>₹2,160</b> (SGST is also ₹2,160)'], 2160, '₹2,160')},
  {id:'e20', topic:'money', src:'Exam style', q:'A bill of ₹2,360 includes GST at 18%. Find the taxable value.', tpl:S(['price incl. GST ₹2,360', 'rate 18%'], 'the taxable value', ['taxable value × 1.18 = 2,360', 'taxable value = 2,360 ÷ 1.18', 'GST = 2,360 − 2,000 = ₹360', 'Answer: <b>₹2,000</b>'], 2000, '₹2,000')},
  {id:'e21', topic:'rate', src:'Exam style', q:'A train 240 m long runs at 72 km/h. How long does it take to cross a bridge 360 m long?', tpl:S(['train 240 m', 'bridge 360 m', 'speed 72 km/h'], 'the time in seconds', ['72 km/h = 72 × 5/18 = 20 m/s', 'Distance = train + bridge = 240 + 360 = 600 m', 'Time = 600 ÷ 20', 'Answer: <b>30 s</b>'], 30, '30 s')},
  {id:'e22', topic:'rate', src:'Bridge to Class 12 Ch 1', q:'A boat covers 36 km downstream in 2 hours and 30 km upstream in 3 hours. Find the speed of the boat in still water and the speed of the stream.', tpl:S(['downstream 36 km in 2 h', 'upstream 30 km in 3 h'], 'boat speed and stream speed', ['Downstream speed u = 36 ÷ 2 = 18 km/h; upstream v = 30 ÷ 3 = 10 km/h', 'Boat = ½(u + v) = ½(28) = 14 km/h', 'Stream = ½(u − v) = ½(8) = 4 km/h', 'Answer: <b>14 km/h and 4 km/h</b>'], NaN, '14, 4', {check:chkNums([14, 4], true), ph:'boat, stream'})},
  {id:'e23', topic:'rate', src:'Exam style', q:'A bus travels for 3 hours at 60 km/h and then for 2 hours at 45 km/h. Find its average speed.', tpl:S(['3 h at 60 km/h', '2 h at 45 km/h'], 'average speed', ['Distances: 3 × 60 = 180 km and 2 × 45 = 90 km', 'Average speed = total distance ÷ total time = 270 ÷ 5', 'Answer: <b>54 km/h</b>'], 54, '54 km/h')},
  {id:'e24', topic:'rate', src:'Case study', q:'Two cars start 300 km apart and drive towards each other at 55 km/h and 45 km/h. After how many hours do they meet?', tpl:S(['gap 300 km', 'speeds 55 and 45 km/h, towards each other'], 'the time', ['Towards each other, speeds add: 55 + 45 = 100 km/h', 'Time = 300 ÷ 100', 'Answer: <b>3 hours</b>'], 3, '3 h')},
  {id:'e25', topic:'work', src:'Exam style', q:'A can finish a job in 12 days and B in 18 days. How long will they take together?', tpl:S(['A: 12 days', 'B: 18 days'], 'time together', ['Rates: 1/12 + 1/18 = 3/36 + 2/36 = 5/36 of the job a day', 'Time = 36/5', 'Answer: <b>7.2 days</b>'], 7.2, '7.2 days')},
  {id:'e26', topic:'work', src:'Bridge to Class 12 Ch 1', q:'Pipes A and B fill a tank in 20 and 30 minutes; pipe C empties it in 15 minutes. If all three are opened together, how long does the tank take to fill?', tpl:S(['A fills in 20 min', 'B fills in 30 min', 'C empties in 15 min'], 'the time', ['Take the tank = LCM(20, 30, 15) = 60 units.', 'A +3, B +2, C −4 units a minute: net +1', 'Time = 60 ÷ 1', 'Answer: <b>60 minutes</b>'], 60, '60 min')},
  {id:'e27', topic:'work', src:'Exam style', q:'A can do a job in 15 days and B in 10 days. They work together for 4 days, then B leaves. In how many more days will A finish the job?', tpl:S(['A: 15 days, B: 10 days', 'together 4 days'], 'days A needs for the rest', ['Together: 1/15 + 1/10 = 1/6 of the job a day', 'In 4 days: 4/6 = 2/3 is done, so 1/3 is left', 'A alone: (1/3) ÷ (1/15) = 5', 'Answer: <b>5 days</b>'], 5, '5 days')},
  {id:'e28', topic:'work', src:'Case study', q:'A can paint a hall in 6 days and B in 9 days. Working together they finish it and are paid ₹3,000. Find A’s share.', tpl:S(['A: 6 days, B: 9 days', 'payment ₹3,000'], 'A’s share', ['Wages go by work done. Working the same days, work done ∝ rate.', 'Rates 1/6 : 1/9 = 3 : 2', 'A’s share = 3/5 × 3,000', 'Answer: <b>₹1,800</b>'], 1800, '₹1,800')},
  {id:'e29', topic:'avg', src:'Exam style', q:'30 kg of sugar at ₹42/kg is mixed with 20 kg at ₹47/kg. Find the price of the mixture per kg.', tpl:S(['30 kg at ₹42', '20 kg at ₹47'], 'mean price', ['Total cost = 30 × 42 + 20 × 47 = 1,260 + 940 = ₹2,200', 'Total weight = 50 kg', 'Answer: <b>₹44 per kg</b>'], 44, '₹44')},
  {id:'e30', topic:'avg', src:'Bridge to Class 12 Ch 1', q:'In what ratio must rice at ₹36/kg be mixed with rice at ₹48/kg to get a mixture worth ₹40/kg?', tpl:S(['c = 36, d = 48, m = 40'], 'cheaper : dearer', ['cheaper : dearer = (d − m) : (m − c)', '= (48 − 40) : (40 − 36) = 8 : 4', 'Answer: <b>2 : 1</b>'], NaN, '2 : 1', {check:chkRatio([2, 1]), ph:'cheaper : dearer'})},
  {id:'e31', topic:'avg', src:'Exam style', q:'How many litres of water must be added to 40 litres of milk costing ₹50 a litre so that the mixture is worth ₹40 a litre?', tpl:S(['milk ₹50/L, water ₹0', 'mixture ₹40/L', '40 L of milk'], 'litres of water', ['Water : milk = (50 − 40) : (40 − 0) = 10 : 40 = 1 : 4', 'Water = 40 ÷ 4 = 10 L', 'Check: 40 × 50 = ₹2,000 for 50 L is ₹40 a litre ✓', 'Answer: <b>10 litres</b>'], 10, '10 L')},
  {id:'e32', topic:'avg', src:'Exam style', q:'The average of 30 numbers is 24. When one number is removed, the average of the rest is 23.5. Find the number removed.', tpl:S(['30 numbers, average 24', '29 numbers, average 23.5'], 'the number removed', ['Sum of 30 = 30 × 24 = 720', 'Sum of 29 = 29 × 23.5 = 681.5', 'Removed = 720 − 681.5', 'Answer: <b>38.5</b>'], 38.5, '38.5')},
  {id:'e33', topic:'growth', src:'Exam style', q:'Find the simple interest on ₹8,000 at 7.5% p.a. for 3 years.', tpl:S(['P = 8,000, R = 7.5, T = 3'], 'SI', ['SI = PRT/100 = 8,000 × 7.5 × 3 ÷ 100', '= 80 × 22.5', 'Answer: <b>₹1,800</b>'], 1800, '₹1,800')},
  {id:'e34', topic:'growth', src:'Exam style', q:'Find the compound interest on ₹15,000 at 8% p.a. for 2 years, compounded annually.', tpl:S(['P = 15,000, r = 8%, n = 2'], 'CI', ['A = 15,000 × 1.08² = 15,000 × 1.1664 = ₹17,496', 'CI = A − P = 17,496 − 15,000', 'Answer: <b>₹2,496</b>'], 2496, '₹2,496')},
  {id:'e35', topic:'growth', src:'Exam style', q:'Find the difference between the compound and simple interest on ₹20,000 for 2 years at 6% p.a.', tpl:S(['P = 20,000, r = 6%, 2 years'], 'CI − SI', ['For 2 years, CI − SI = P(r/100)²', '= 20,000 × 0.06² = 20,000 × 0.0036', 'Answer: <b>₹72</b>'], 72, '₹72')},
  {id:'e36', topic:'growth', src:'Bridge to Class 11 Ch 13', q:'Find the effective annual rate of 12% p.a. compounded quarterly, correct to 2 decimal places.', tpl:S(['i = 12%, k = 4'], 'the effective rate', ['Rate per quarter = 12/4 = 3%', 'r<sub>eff</sub> = (1.03)⁴ − 1 = 1.125509 − 1', 'Answer: <b>12.55%</b>'], 12.550881, '12.55%')},
  {id:'e37', topic:'cagr', src:'Bridge to Class 12 Ch 9', q:'A company’s revenue grew from ₹40 lakh to ₹58.564 lakh in 4 years. Find its CAGR.', tpl:S(['SV = 40, EV = 58.564 (₹ lakh)', 'n = 4'], 'CAGR', ['EV/SV = 58.564 ÷ 40 = 1.4641', '(1.4641)<sup>1/4</sup> = 1.1 (because 1.1² = 1.21 and 1.21² = 1.4641)', 'CAGR = 1.1 − 1 = 0.10', 'Answer: <b>10%</b>'], 10, '10%')},
  {id:'e38', topic:'cagr', src:'Exam style', q:'A machine costs ₹1,20,000. Its scrap value after 6 years is ₹12,000. Find the yearly depreciation by the straight-line method.', tpl:S(['cost ₹1,20,000', 'scrap ₹12,000', 'life 6 years'], 'yearly depreciation', ['Depreciable amount = 1,20,000 − 12,000 = ₹1,08,000', 'Yearly = 1,08,000 ÷ 6', 'Answer: <b>₹18,000</b>'], 18000, '₹18,000')},
  {id:'e39', topic:'cagr', src:'Bridge to Accountancy Ch 15', q:'A machine costs ₹2,00,000 and is depreciated at 20% p.a. on the written-down value. Find its book value after 3 years.', tpl:S(['cost ₹2,00,000', 'WDV 20% p.a.', '3 years'], 'book value', ['Each year the value is multiplied by 0.8.', '2,00,000 × 0.8³ = 2,00,000 × 0.512', 'Year by year: 1,60,000 → 1,28,000 → 1,02,400', 'Answer: <b>₹1,02,400</b>'], 102400, '₹1,02,400')},
  {id:'e40', topic:'cagr', src:'Case study', q:'A village of 20,000 people loses 5% of its population every year as people move to cities. Find the population after 2 years.', tpl:S(['P = 20,000', 'falls 5% a year', '2 years'], 'the population', ['Multiplier each year: 1 − 0.05 = 0.95', '20,000 × 0.95² = 20,000 × 0.9025', 'Answer: <b>18,050</b>'], 18050, '18,050')}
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
  ['Ratio', 'one part = total ÷ (a + b) · shares a/(a + b) and b/(a + b) · simplify by the HCF', '₹600 in 2 : 3 → ₹240, ₹360'],
  ['Joining ratios', 'make the shared term equal with the LCM', 'A : B = 3 : 4, B : C = 6 : 5 → 9 : 12 : 10'],
  ['Proportion', 'a : b = c : d ⇔ ad = bc · fourth bc/a · third b²/a · mean √(ab)', 'mean proportional of 4 and 25 = 10'],
  ['Direct / inverse', 'y/x constant / xy constant · man-days: M₁D₁H₁ = M₂D₂H₂', '8 workers × 15 days = 12 × 10'],
  ['Percentage', 'x% of y = xy/100 · a as % of b = a/b × 100 · whole = part × 100/x', '32% of N = 80 → N = 250'],
  ['% change', 'change ÷ original × 100 · multiplier 1 ± r/100 · net a + b + ab/100', '+20% then −20% = −4%'],
  ['Reverse %', 'original = new ÷ multiplier · undo a rise of r%: fall of r/(100 + r) × 100', '₹500 after +25% → ₹400'],
  ['Profit, discount', 'profit % on CP · discount % on MP · SP = MP(1 − d/100)', '20% then 10% off = 28% off'],
  ['GST', 'tax = r% of the taxable value · inclusive price P: tax = P × r/(100 + r) · CGST = SGST = half', '₹1,180 incl. 18% → GST ₹180'],
  ['Speed', 'D = ST · km/h × 5/18 = m/s · average = total D ÷ total T (= 2ab/(a + b) for equal distances)', '40 and 60 km/h → 48 km/h'],
  ['Relative speed', 'towards: a + b · same way: a − b · train: (L + P) ÷ speed · boat ½(u + v), stream ½(u − v)', '240 m + 360 m at 20 m/s → 30 s'],
  ['Work & pipes', 'rate = 1/time · rates add, outlets subtract · time = 1 ÷ net rate · wages ∝ work done', '1/10 + 1/15 = 1/6 → 6 days'],
  ['Weighted average', 'm = (q₁c + q₂d)/(q₁ + q₂)', '20 at 60, 30 at 70 → 66'],
  ['Alligation', 'cheaper : dearer = (d − m) : (m − c) · water = price 0', '₹36, ₹48 → ₹40: 2 : 1'],
  ['Interest', 'SI = PRT/100 · A = P(1 + r/100)ⁿ · CI = A − P · 2-year CI − SI = P(r/100)²', '₹15,000, 8%, 2 y → CI ₹2,496'],
  ['Compounding k times', 'A = P(1 + r/100k)<sup>nk</sup> · effective (1 + i/k)<sup>k</sup> − 1', '12% quarterly → 12.55%'],
  ['CAGR', '(EV/SV)<sup>1/n</sup> − 1 · years n = log(EV/SV) ÷ log(1 + r)', '1,000 → 1,210 in 2 y: 10%'],
  ['Depreciation', 'straight line (C − S)/n · WDV: book value × (1 − r/100)ⁿ', '₹2,00,000 at 20% WDV, 3 y → ₹1,02,400']], {txt:true})}</section>
<section class="panel"><h3>Where marks are lost</h3><ul class="clean">
 <li>Using the wrong base: profit % on SP instead of CP, or % change on the new value instead of the old.</li>
 <li>Adding successive percentages (+10% then +10% is +21%) or successive discounts (20% and 10% is 28%).</li>
 <li>Taking the tax as r% of a GST-inclusive price instead of P × r/(100 + r).</li>
 <li>Comparing quantities in different units in a ratio or a speed question (minutes with hours, km/h with metres).</li>
 <li>Averaging two speeds, two averages or two prices without weighting them.</li>
 <li>Swapping the alligation ratio: cheaper : dearer = (d − m) : (m − c).</li>
 <li>Adding times in work questions instead of rates.</li>
 <li>Writing CAGR as total growth ÷ years, or forgetting to subtract the scrap value in straight-line depreciation.</li></ul>
 <p class="note"><b>Book slips:</b> none. This foundation lab uses standard Class 8–10 arithmetic. Every example and answer key here was recomputed independently before it was published.</p></section>`;

/* =========================================================================================
   DRILLS (also used by "+ random problem" in the Exam questions section)
   Every generator returns kind + p (the numbers shown in the question); tests/testF02.py recomputes the answer from them.
   ========================================================================================= */
const mi = v => v < 0 ? `(${M}${fmt(-v, 2)})` : fmt(v, 2);
const sup2 = e => `<sup>${e}</sup>`;
const UNITS = [['minutes', 'hours', 60, 5], ['paise', 'rupees', 100, 5], ['cm', 'metres', 100, 5], ['grams', 'kg', 1000, 50]];
defDrill('ratio', {sec:'ratio', title:'Ratios', gens:[
  () => { let a, b; do { a = rnd(1, 12); b = rnd(1, 12); } while (a === b || gcd(a, b) !== 1); const k = rnd(2, 12), dec = Math.random() < 0.35, x = a * k / (dec ? 10 : 1), y = b * k / (dec ? 10 : 1);
    return {q:`Write ${fmt(x, 2)} : ${fmt(y, 2)} in its simplest form.`, steps:[dec ? `Clear the decimals: multiply both terms by 10 to get ${a * k} : ${b * k}.` : `Both terms are whole numbers: ${a * k} : ${b * k}.`, `The HCF of ${a * k} and ${b * k} is ${k}; divide both terms by it.`, `Answer: <b>${a} : ${b}</b>`], ans:NaN, ansText:`${a} : ${b}`, check:chkRatio([a, b]), ph:'e.g. 3:5', kind:'simp', p:{x, y}}; },
  () => { const [s, B, f, st] = pick(UNITS); let x, y; do { x = rnd(1, 19) * st; y = rnd(1, 5); } while (x === y * f); const t = simp([x, y * f]);
    return {q:`Write ${x} ${s} : ${y} ${B} in its simplest form.`, steps:[`Same unit first: ${y} ${B} = ${y * f} ${s}.`, `${x} : ${y * f}; the HCF is ${gcd(x, y * f)}.`, `Answer: <b>${rt(t)}</b>`], ans:NaN, ansText:rt(t), check:chkRatio(t), ph:'e.g. 3:8', kind:'unit', p:{x, y}, f}; },
  () => { const n = pick([2, 3, 3]), parts = Array.from({length:n}, () => rnd(1, 9)), sum = parts.reduce((s, x) => s + x, 0), T = sum * rnd(2, 40) * pick([10, 25, 50, 100]), who = rnd(0, n - 1), nm = ['A', 'B', 'C'], v = T * parts[who] / sum;
    return {q:`Divide ${mon(T)} among ${n === 2 ? 'A and B' : 'A, B and C'} in the ratio ${rt(parts)}. Find ${nm[who]}’s share.`, steps:[`Parts in all: ${parts.join(' + ')} = ${sum}`, `One part = ${mon(T)} ÷ ${sum} = ${mon(T / sum)}`, `${nm[who]} has ${parts[who]} part${parts[who] > 1 ? 's' : ''}: ${parts[who]} × ${mon(T / sum)}`, `Answer: <b>${mon(v)}</b>`], ans:v, ansText:mon(v), ph:'₹', kind:'share', p:{T, parts}, who}; },
  () => { const a = rnd(1, 9), b = rnd(2, 9), c = rnd(2, 9), d = rnd(1, 9), t = simp([a * c, b * d]);
    return {q:`A : B = ${a} : ${b} and B : C = ${c} : ${d}. Find A : C in its simplest form.`, steps:[`A/B = ${a}/${b} and B/C = ${c}/${d}.`, `A/C = (A/B) × (B/C) = ${a * c}/${b * d}`, `Simplify ${a * c} : ${b * d}.`, `Answer: <b>${rt(t)}</b>`], ans:NaN, ansText:rt(t), check:chkRatio(t), ph:'A : C', kind:'comb', p:{a, b, c, d}}; },
  () => { let a, b; do { a = rnd(1, 9); b = rnd(2, 12); } while (a >= b || gcd(a, b) !== 1); const k = rnd(2, 15), D = (b - a) * k, ask = pick(['x', 'y']), v = (ask === 'x' ? a : b) * k;
    return {q:`x : y = ${a} : ${b} and y − x = ${D}. Find ${ask}.`, steps:[`y − x is ${b} − ${a} = ${b - a} parts.`, `One part = ${D} ÷ ${b - a} = ${k}`, `${ask} = ${ask === 'x' ? a : b} × ${k}`, `Answer: <b>${v}</b>`], ans:v, ansText:String(v), kind:'diff', p:{a, b, D}, ask}; }]});
defDrill('prop', {sec:'prop', title:'Proportion', gens:[
  () => { const n1 = rnd(2, 15), u = pick([12, 15, 18, 24, 25, 35, 42.5, 60, 7.5]), n2 = rnd(2, 30), C1 = n1 * u, it = pick(['notebooks', 'kg of dal', 'metres of cloth', 'litres of oil']);
    return {q:`${n1} ${it} cost ${mon(C1)}. What do ${n2} ${it} cost?`, steps:['More items, more money: direct proportion.', `Cost of 1 = ${mon(C1)} ÷ ${n1} = ${mon(u)}`, `${n2} × ${mon(u)}`, `Answer: <b>${mon(n2 * u)}</b>`], ans:n2 * u, ansText:mon(n2 * u), ph:'₹', kind:'dir', p:{n1, C1, n2}}; },
  () => { let w1, d1, w2; do { w1 = rnd(3, 24); d1 = rnd(4, 30); w2 = rnd(2, 30); } while (w1 === w2 || (w1 * d1) % w2); const v = w1 * d1 / w2;
    return {q:`${w1} workers finish a job in ${d1} days. How many days would ${w2} workers take at the same rate?`, steps:['More workers, fewer days: inverse proportion.', `The job = ${w1} × ${d1} = ${w1 * d1} worker-days`, `${w1 * d1} ÷ ${w2}`, `Answer: <b>${v} days</b>`], ans:v, ansText:v + ' days', ph:'days', kind:'inv', p:{w1, d1, w2}}; },
  () => { const t = pick(['fourth', 'third', 'mean']); let a, b, c, v, q, st;
    if (t === 'fourth'){ do { a = rnd(2, 12); b = rnd(2, 20); c = rnd(2, 30); } while ((b * c) % a); v = b * c / a; q = `Find the fourth proportional to ${a}, ${b} and ${c}.`; st = [`${a} : ${b} = ${c} : x`, `x = ${b} × ${c} ÷ ${a} = ${b * c} ÷ ${a}`]; }
    else if (t === 'third'){ do { a = rnd(2, 12); b = rnd(2, 30); } while ((b * b) % a || a === b); v = b * b / a; q = `Find the third proportional to ${a} and ${b}.`; st = [`${a} : ${b} = ${b} : x`, `x = ${b}² ÷ ${a} = ${b * b} ÷ ${a}`]; }
    else { const k = rnd(1, 5), m = rnd(1, 6); let n; do n = rnd(1, 8); while (n === m); a = k * m * m; b = k * n * n; v = k * m * n; q = `Find the mean proportional between ${a} and ${b}.`; st = [`${a} : x = x : ${b} ⇒ x² = ${a} × ${b} = ${a * b}`, `x = √${a * b}`]; }
    return {q, steps:[...st, `Answer: <b>${v}</b>`], ans:v, ansText:String(v), kind:t, p:t === 'fourth' ? {a, b, c} : {a, b}}; },
  () => { let M1, H1, D1, M2, H2, v; do { M1 = rnd(4, 24); H1 = rnd(5, 10); D1 = rnd(5, 30); M2 = rnd(4, 30); H2 = rnd(4, 10); v = M1 * H1 * D1 / (M2 * H2); } while (!Number.isInteger(v * 2) || (M1 === M2 && H1 === H2) || v < 1);
    return {q:`${M1} people working ${H1} hours a day finish a job in ${D1} days. How many days will ${M2} people working ${H2} hours a day take?`, steps:['The same job needs the same person-hours: M₁H₁D₁ = M₂H₂D₂', `${M1} × ${H1} × ${D1} = ${M1 * H1 * D1} person-hours`, `D₂ = ${M1 * H1 * D1} ÷ (${M2} × ${H2}) = ${M1 * H1 * D1} ÷ ${M2 * H2}`, `Answer: <b>${fmt(v, 2)} days</b>`], ans:v, ansText:fmt(v, 2) + ' days', ph:'days', kind:'mdh', p:{M1, H1, D1, M2, H2}}; }]});
defDrill('pct', {sec:'pct', title:'Percentages', gens:[
  () => { const x = pick([5, 10, 12.5, 15, 20, 25, 30, 37.5, 40, 45, 60, 62.5, 75, 2.5, 17.5, 120]), y = rnd(2, 99) * pick([4, 8, 10, 20, 40]), v = x * y / 100;
    return {q:`Find ${fmt(x, 2)}% of ${fmt(y, 0)}.`, steps:[`${fmt(x, 2)}% = ${fmt(x, 2)}/100 = ${fmt(x / 100, 4)}`, `${fmt(x / 100, 4)} × ${fmt(y, 0)}`, `Answer: <b>${fmt(v, 2)}</b>`], ans:v, ansText:fmt(v, 2), kind:'of', p:{x, y}}; },
  () => { let b, x, a; do { b = pick([40, 50, 60, 80, 120, 125, 160, 200, 250, 320, 400, 500, 640, 800]); x = pick([5, 10, 12.5, 15, 20, 25, 30, 35, 40, 45, 60, 62.5, 75, 80, 85, 90, 120, 150]); a = b * x / 100; } while (!Number.isInteger(a * 2));
    return {q:`${fmt(a, 2)} is what per cent of ${fmt(b, 0)}?`, steps:['% = part ÷ whole × 100', `${fmt(a, 2)} ÷ ${fmt(b, 0)} = ${fmt(a / b, 4)}`, '× 100', `Answer: <b>${fmt(x, 2)}%</b>`], ans:x, ansText:fmt(x, 2) + '%', ph:'%', kind:'aspct', p:{a, b}}; },
  () => { let x, W, a; do { x = pick([4, 5, 8, 12, 15, 16, 20, 24, 25, 30, 32, 35, 40, 45, 60, 75]); W = rnd(2, 80) * pick([5, 10, 25]); a = W * x / 100; } while (!Number.isInteger(a));
    return {q:`${x}% of a number is ${fmt(a, 0)}. Find the number.`, steps:[`${x}/100 × N = ${fmt(a, 0)}`, `N = ${fmt(a, 0)} × 100 ÷ ${x}`, `Answer: <b>${fmt(W, 0)}</b>`], ans:W, ansText:fmt(W, 0), kind:'whole', p:{x, a}}; },
  () => { const d = pick([4, 5, 8, 10, 16, 20, 25, 40, 50]); let n; do n = rnd(1, d - 1); while (gcd(n, d) !== 1); const v = 100 * n / d;
    return {q:`Write ${n}/${d} as a percentage.`, steps:[`${n}/${d} × 100`, `= ${100 * n}/${d}`, `Answer: <b>${fmt(v, 2)}%</b>`], ans:v, ansText:fmt(v, 2) + '%', ph:'%', kind:'conv', p:{n, d}}; }]});
defDrill('pchg', {sec:'pchg', title:'% change', gens:[
  () => { let old, x, up, nw; do { old = rnd(2, 99) * pick([4, 8, 10, 20]); x = pick([5, 8, 10, 12, 12.5, 15, 20, 25, 30, 35, 40, 50, 60, 75]); up = Math.random() < 0.5; nw = old * (1 + (up ? x : -x) / 100); } while (!near(nw * 100, Math.round(nw * 100)));
    return {q:`A price changes from ${mon(old)} to ${mon(nw)}. Find the percentage ${up ? 'increase' : 'decrease'}.`, steps:[`Change = ${mon(Math.abs(nw - old))}`, `% ${up ? 'increase' : 'decrease'} = ${mon(Math.abs(nw - old))} ÷ ${mon(old)} × 100 (divide by the old price)`, `Answer: <b>${fmt(x, 2)}%</b>`], ans:x, ansText:fmt(x, 2) + '%', ph:'%', kind:'chg', p:{old, nw}}; },
  () => { let a, b; do { a = rnd(-6, 6) * 5; b = rnd(-6, 6) * 5; } while (!a || !b); const v = a + b + a * b / 100, w = z => z > 0 ? `rises by ${z}%` : `falls by ${-z}%`, m = (1 + a / 100) * (1 + b / 100);
    return {q:`A value ${w(a)} and then ${w(b)}. Find the net percentage change (type a fall as a negative number).`, steps:[`Multipliers: ${mult(a)} × ${mult(b)} = ${fmt(m, 4)}`, `Net change = (${fmt(m, 4)} − 1) × 100. Or a + b + ab/100 = ${fmt(a, 2)} + ${mi(b)} + ${mi(a * b / 100)}`, `Answer: <b>${sg2(v)}%</b>`], ans:v, ansText:sg2(v) + '%', ph:'% (− for a fall)', kind:'succ', p:{a, b}}; },
  () => { const r = pick([5, 10, 12.5, 20, 25, 40, 50, 60, -5, -10, -12.5, -15, -20, -25, -40]); let O, F_; do { O = rnd(4, 80) * 50; F_ = O * (1 + r / 100); } while (!Number.isInteger(F_));
    return {q:`After a ${r > 0 ? 'rise' : 'fall'} of ${fmt(Math.abs(r), 2)}%, a price is ${mon(F_)}. Find the price before the change.`, steps:[`old × ${mult(r)} = ${mon(F_)}`, `old = ${mon(F_)} ÷ ${mult(r)}`, `Check: ${mon(O)} ${r > 0 ? '+' : M} ${fmt(Math.abs(r), 2)}% of it = ${mon(F_)} ✓`, `Answer: <b>${mon(O)}</b>`], ans:O, ansText:mon(O), ph:'₹', kind:'rev', p:{F:F_, r}}; },
  () => { const r = pick([10, 20, 25, 40, 50, 60, 100, 12.5]), v = r / (100 + r) * 100, sal = Math.random() < 0.5;
    return {q: sal ? `A’s salary is ${fmt(r, 2)}% more than B’s. By what percentage is B’s salary less than A’s? (2 decimal places if needed)` : `A price rises by ${fmt(r, 2)}%. By what percentage must the new price fall to get back to the original? (2 decimal places if needed)`, steps:[`Take the original as 100; after the rise it is ${fmt(100 + r, 2)}.`, `The fall needed is ${fmt(r, 2)} out of ${fmt(100 + r, 2)}: ${fmt(r, 2)} ÷ ${fmt(100 + r, 2)} × 100`, `Answer: <b>${fmt(v, 2)}%</b>`], ans:v, ansText:fmt(v, 2) + '%', ph:'%', kind:'undo', p:{r}}; }]});
defDrill('money', {sec:'money', title:'Profit, discount & GST', gens:[
  () => { const g = pick([5, 8, 10, 12.5, 15, 20, 25, 30, 40, -5, -8, -10, -12.5, -15, -20, -25]); let CP, SP; do { CP = rnd(4, 120) * 25; SP = CP * (1 + g / 100); } while (!Number.isInteger(SP));
    return {q:`An article bought for ${mon(CP)} is sold for ${mon(SP)}. Find the profit or loss per cent (type a loss as a negative number).`, steps:[`${g > 0 ? 'Profit' : 'Loss'} = ${mon(Math.abs(SP - CP))}`, `${g > 0 ? 'Profit' : 'Loss'} % = ${mon(Math.abs(SP - CP))} ÷ ${mon(CP)} × 100 (on the cost price)`, `Answer: <b>${sg2(g)}%</b> (${g > 0 ? 'profit' : 'loss'})`], ans:g, ansText:sg2(g) + '%', ph:'% (− for a loss)', kind:'pl', p:{CP, SP}}; },
  () => { const MP = rnd(8, 160) * 25, d = pick([5, 10, 12, 15, 20, 25, 30, 40]), SP = MP * (1 - d / 100);
    return Math.random() < 0.4 ? {q:`An item marked ${mon(MP)} is sold for ${mon(SP)}. Find the discount per cent.`, steps:[`Discount = ${mon(MP)} − ${mon(SP)} = ${mon(MP - SP)}`, `Discount % = ${mon(MP - SP)} ÷ ${mon(MP)} × 100 (on the marked price)`, `Answer: <b>${d}%</b>`], ans:d, ansText:d + '%', ph:'%', kind:'discp', p:{MP, SP}}
      : {q:`An item is marked ${mon(MP)} and sold at a discount of ${d}%. Find the selling price.`, steps:[`Discount = ${d}% of ${mon(MP)} = ${mon(MP - SP)}`, `SP = ${mon(MP)} − ${mon(MP - SP)} (or ${mon(MP)} × ${mult(-d)})`, `Answer: <b>${mon(SP)}</b>`], ans:SP, ansText:mon(SP), ph:'₹', kind:'disc', p:{MP, d}}; },
  () => { const B = rnd(4, 200) * 50, d = pick([0, 5, 10, 20]), r = pick([5, 18, 18, 40]), T = B * (1 - d / 100), v = T * (1 + r / 100);
    return {q:`The list price of an item is ${mon(B)}${d ? `, the shop gives a ${d}% discount,` : ' (no discount)'} and GST is ${r}%. How much does the buyer pay?`, steps:[d ? `Taxable value = ${mon(B)} × ${mult(-d)} = ${mon(T)} (GST comes after the discount)` : `Taxable value = ${mon(T)}`, `GST = ${r}% of ${mon(T)} = ${mon(T * r / 100)}`, `Total = ${mon(T)} + ${mon(T * r / 100)}`, `Answer: <b>${mon(v)}</b>`], ans:v, ansText:mon(v), ph:'₹', kind:'inv', p:{B, d, r}}; },
  () => { const base = rnd(4, 400) * 50, r = pick([5, 18, 18, 40]), P = base * (1 + r / 100), ask = pick(['tax', 'base']), v = ask === 'tax' ? P - base : base;
    return {q:`A price of ${mon(P)} includes GST at ${r}%. Find ${ask === 'tax' ? 'the GST in it' : 'the taxable value'}.`, steps:[`taxable value × ${mult(r)} = ${mon(P)}`, `taxable value = ${mon(P)} ÷ ${mult(r)} = ${mon(base)}`, `GST = ${mon(P)} − ${mon(base)} = ${mon(P - base)} (= ${mon(P)} × ${r}/${100 + r})`, `Answer: <b>${mon(v)}</b>`], ans:v, ansText:mon(v), ph:'₹', kind:'incl', p:{P, r}, ask}; },
  () => { const g = pick([5, 10, 12.5, 15, 20, 25, 40, -5, -10, -20, -25]); let CP, SP; do { CP = rnd(4, 120) * 40; SP = CP * (1 + g / 100); } while (!Number.isInteger(SP));
    return Math.random() < 0.5 ? {q:`By selling an article for ${mon(SP)}, a trader makes a ${g > 0 ? 'profit' : 'loss'} of ${fmt(Math.abs(g), 2)}%. Find the cost price.`, steps:[`SP = CP × ${mult(g)}`, `CP = ${mon(SP)} ÷ ${mult(g)}`, `Answer: <b>${mon(CP)}</b>`], ans:CP, ansText:mon(CP), ph:'₹', kind:'cp', p:{SP, g}}
      : {q:`An article costs ${mon(CP)}. At what price must it be sold to make a ${g > 0 ? 'profit' : 'loss'} of ${fmt(Math.abs(g), 2)}%?`, steps:[`SP = CP × ${mult(g)}`, `${mon(CP)} × ${mult(g)}`, `Answer: <b>${mon(SP)}</b>`], ans:SP, ansText:mon(SP), ph:'₹', kind:'sp', p:{CP, g}}; }]});
defDrill('rate', {sec:'rate', title:'Speed & time', gens:[
  () => { if (Math.random() < 0.5){ const v = rnd(1, 10) * 18, s = v * 5 / 18; return {q:`Convert ${v} km/h to m/s.`, steps:['km/h → m/s: multiply by 5/18', `${v} × 5/18 = ${v / 18} × 5`, `Answer: <b>${s} m/s</b>`], ans:s, ansText:s + ' m/s', ph:'m/s', kind:'kmh', p:{v}}; }
    const v = rnd(1, 12) * 5, s = v * 18 / 5; return {q:`Convert ${v} m/s to km/h.`, steps:['m/s → km/h: multiply by 18/5', `${v} × 18/5 = ${v / 5} × 18`, `Answer: <b>${s} km/h</b>`], ans:s, ansText:s + ' km/h', ph:'km/h', kind:'ms', p:{v}}; },
  () => { const L = rnd(8, 40) * 10, P = pick([0, 0, rnd(5, 50) * 10]), v = pick([36, 54, 72, 90, 108]), s = v * 5 / 18, t = (L + P) / s;
    return {q:`A train ${L} m long runs at ${v} km/h. How long does it take to pass ${P ? `a platform ${P} m long` : 'a signal pole'}? Give the time in seconds (2 decimal places if needed).`, steps:[`${v} km/h = ${v} × 5/18 = ${s} m/s`, P ? `Distance = train + platform = ${L} + ${P} = ${L + P} m` : `Distance = the train’s own length = ${L} m`, `Time = ${L + P} ÷ ${s}`, `Answer: <b>${fmt(t, 2)} s</b>`], ans:t, ansText:fmt(t, 2) + ' s', ph:'seconds', kind:'train', p:{L, P, v}}; },
  () => { if (Math.random() < 0.5){ const [a, b] = pick([[40, 60], [30, 60], [60, 90], [20, 30], [45, 90], [36, 45], [50, 75], [40, 80], [48, 72], [30, 45]]), v = 2 * a * b / (a + b);
      return {q:`A car goes from P to Q at ${a} km/h and comes back at ${b} km/h. Find its average speed for the whole trip (2 decimal places if needed).`, steps:['Equal distances: average speed = 2ab/(a + b), not (a + b)/2.', `2 × ${a} × ${b} ÷ (${a} + ${b}) = ${2 * a * b} ÷ ${a + b}`, `Answer: <b>${fmt(v, 2)} km/h</b>`], ans:v, ansText:fmt(v, 2) + ' km/h', ph:'km/h', kind:'avg2', p:{a, b}}; }
    let t1, a, t2, b; do { t1 = rnd(1, 4); a = rnd(6, 16) * 5; t2 = rnd(1, 4); b = rnd(6, 16) * 5; } while (a === b); const v = (a * t1 + b * t2) / (t1 + t2);
    return {q:`A bus runs for ${t1} h at ${a} km/h and then for ${t2} h at ${b} km/h. Find its average speed (2 decimal places if needed).`, steps:[`Distances: ${t1} × ${a} = ${t1 * a} km and ${t2} × ${b} = ${t2 * b} km`, `Average speed = total distance ÷ total time = ${t1 * a + t2 * b} ÷ ${t1 + t2}`, `Answer: <b>${fmt(v, 2)} km/h</b>`], ans:v, ansText:fmt(v, 2) + ' km/h', ph:'km/h', kind:'avgt', p:{t1, a, t2, b}}; },
  () => { const opp = Math.random() < 0.5; let a, b, D; do { a = rnd(4, 20) * 5; b = rnd(2, 18) * 5; D = rnd(2, 60) * 10; } while (!opp && a <= b); const rel = opp ? a + b : a - b, t = D / rel;
    return {q: opp ? `Two cars ${D} km apart drive towards each other at ${a} km/h and ${b} km/h. After how many hours do they meet? (2 decimal places if needed)` : `A van is ${D} km ahead, driving at ${b} km/h. A car follows at ${a} km/h. After how many hours does the car catch up? (2 decimal places if needed)`, steps:[opp ? `Towards each other: relative speed = ${a} + ${b} = ${rel} km/h` : `Same direction: relative speed = ${a} − ${b} = ${rel} km/h`, `Time = gap ÷ relative speed = ${D} ÷ ${rel}`, `Answer: <b>${fmt(t, 2)} h</b>`], ans:t, ansText:fmt(t, 2) + ' h', ph:'hours', kind:opp ? 'meet' : 'chase', p:{D, a, b}}; },
  () => { const x = rnd(4, 30), y = rnd(1, Math.min(x - 1, 8)), u = x + y, v = x - y, ask = pick(['boat', 'stream']), ans = ask === 'boat' ? x : y;
    return {q:`A boat goes downstream at ${u} km/h and upstream at ${v} km/h. Find the speed of the ${ask === 'boat' ? 'boat in still water' : 'stream'}.`, steps:[`Downstream = b + s = ${u}; upstream = b − s = ${v}`, ask === 'boat' ? `b = ½(${u} + ${v}) = ½ × ${u + v}` : `s = ½(${u} − ${v}) = ½ × ${u - v}`, `Answer: <b>${ans} km/h</b>`], ans, ansText:ans + ' km/h', ph:'km/h', kind:'boat', p:{u, v}, ask}; }]});
defDrill('work', {sec:'work', title:'Work & pipes', gens:[
  () => { let a, b; do { a = rnd(2, 30); b = rnd(2, 30); } while (a === b); const v = a * b / (a + b);
    return {q:`A can finish a job in ${a} days and B in ${b} days. How many days will they take together? (2 decimal places if needed)`, steps:[`Rates: 1/${a} + 1/${b} = ${fr(1 / a + 1 / b)} of the job a day`, `Time = 1 ÷ ${fr(1 / a + 1 / b)} = ${fr(v)}`, `Answer: <b>${fmt(v, 2)} days</b>`], ans:v, ansText:fmt(v, 2) + ' days', ph:'days', kind:'two', p:{a, b}}; },
  () => { let x, a, v; do { x = rnd(2, 20); a = rnd(x + 1, 60); v = a * x / (a - x); } while (!Number.isInteger(v * 4) || v > 120);
    return {q:`A and B together finish a job in ${x} days. A alone takes ${a} days. How long would B take alone?`, steps:[`B’s rate = 1/${x} − 1/${a} = ${fr(1 / x - 1 / a)}`, `B’s time = 1 ÷ ${fr(1 / x - 1 / a)}`, `Answer: <b>${fmt(v, 2)} days</b>`], ans:v, ansText:fmt(v, 2) + ' days', ph:'days', kind:'alone', p:{x, a}}; },
  () => { let a, c, v; do { a = rnd(2, 20); c = rnd(a + 1, 40); v = a * c / (c - a); } while (!Number.isInteger(v * 4) || v > 200);
    return {q:`A pipe fills a tank in ${a} hours, but a leak can empty the full tank in ${c} hours. With the leak, how long does the tank take to fill?`, steps:[`Net rate = 1/${a} − 1/${c} = ${fr(1 / a - 1 / c)} of the tank an hour`, `Time = 1 ÷ ${fr(1 / a - 1 / c)}`, `Answer: <b>${fmt(v, 2)} hours</b>`], ans:v, ansText:fmt(v, 2) + ' h', ph:'hours', kind:'leak', p:{a, c}}; },
  () => { let a, b, k, left, v; do { a = rnd(6, 30); b = rnd(6, 30); k = rnd(1, 8); left = 1 - k * (1 / a + 1 / b); v = left * b; } while (a === b || left <= 0.05 || !near(v * 4, Math.round(v * 4)));
    return {q:`A can do a job in ${a} days and B in ${b} days. They work together for ${k} day${k > 1 ? 's' : ''}, then A leaves. How many more days does B need to finish the job?`, steps:[`Together: 1/${a} + 1/${b} = ${fr(1 / a + 1 / b)} of the job a day`, `In ${k} day${k > 1 ? 's' : ''}: ${fr(k * (1 / a + 1 / b))} is done, so ${fr(left)} is left`, `B alone: ${fr(left)} × ${b}`, `Answer: <b>${fmt(v, 2)} days</b>`], ans:v, ansText:fmt(v, 2) + ' days', ph:'days', kind:'leave', p:{a, b, k}}; },
  () => { let a, b; do { a = rnd(3, 20); b = rnd(3, 20); } while (a === b); const g = gcd(a, b), W = (a + b) / g * rnd(2, 40) * pick([10, 50, 100]), v = W * b / (a + b);
    return {q:`A can do a job in ${a} days and B in ${b} days. They do it together and are paid ${mon(W)}. Find A’s share.`, steps:[`Work done ∝ rate: 1/${a} : 1/${b} = ${b / g} : ${a / g}`, `A’s share = ${b / g}/${(a + b) / g} × ${mon(W)}`, `Answer: <b>${mon(v)}</b>`], ans:v, ansText:mon(v), ph:'₹', kind:'wage', p:{a, b, W}}; }]});
defDrill('avg', {sec:'avg', title:'Averages & alligation', gens:[
  () => { const q1 = rnd(2, 40), c = rnd(10, 90), q2 = rnd(2, 40), d = c + rnd(2, 40), v = (q1 * c + q2 * d) / (q1 + q2);
    return {q:`${q1} kg at ₹${c}/kg is mixed with ${q2} kg at ₹${d}/kg. Find the price of the mixture per kg (2 decimal places if needed).`, steps:[`Total cost = ${q1} × ${c} + ${q2} × ${d} = ₹${q1 * c + q2 * d}`, `Total weight = ${q1 + q2} kg`, `${q1 * c + q2 * d} ÷ ${q1 + q2}`, `Answer: <b>₹${fmt(v, 2)}</b>`], ans:v, ansText:'₹' + fmt(v, 2), ph:'₹ per kg', kind:'wmean', p:{q1, c, q2, d}}; },
  () => { const c = rnd(10, 80), d = c + rnd(4, 40), m = rnd(c + 1, d - 1), t = simp([d - m, m - c]);
    return {q:`In what ratio must an item at ₹${c}/kg be mixed with one at ₹${d}/kg to get a mixture worth ₹${m}/kg? Give cheaper : dearer.`, steps:['cheaper : dearer = (d − m) : (m − c)', `= (${d} − ${m}) : (${m} − ${c}) = ${d - m} : ${m - c}`, `Answer: <b>${rt(t)}</b>`], ans:NaN, ansText:rt(t), check:chkRatio(t), ph:'cheaper : dearer', kind:'allig', p:{c, d, m}}; },
  () => { let c, d, m, Q, v; do { c = rnd(10, 80); d = c + rnd(4, 40); m = rnd(c + 1, d - 1); Q = rnd(2, 60); v = Q * (d - m) / (m - c); } while (!Number.isInteger(v * 2));
    return {q:`How many kg of rice at ₹${c}/kg must be mixed with ${Q} kg of rice at ₹${d}/kg so that the mixture is worth ₹${m}/kg?`, steps:[`cheaper : dearer = (${d} − ${m}) : (${m} − ${c}) = ${d - m} : ${m - c}`, `cheaper = ${Q} × ${d - m}/${m - c}`, `Answer: <b>${fmt(v, 2)} kg</b>`], ans:v, ansText:fmt(v, 2) + ' kg', ph:'kg', kind:'qty', p:{c, d, m, Q}}; },
  () => { const P = rnd(3, 16) * 5, m = rnd(Math.ceil(P / 2), P - 1), t = simp([P - m, m]);
    return {q:`In what ratio must water be mixed with milk costing ₹${P} a litre to get a mixture worth ₹${m} a litre? Give water : milk.`, steps:['Water costs ₹0, so water is the "cheaper" and milk the "dearer".', `water : milk = (${P} − ${m}) : (${m} − 0) = ${P - m} : ${m}`, `Answer: <b>${rt(t)}</b>`], ans:NaN, ansText:rt(t), check:chkRatio(t), ph:'water : milk', kind:'water', p:{P, m}}; },
  () => { const n = rnd(10, 50), A = rnd(20, 80), x = rnd(1, 150), v = (n * A - x) / (n - 1);
    return {q:`The average of ${n} numbers is ${A}. One of them, ${x}, is removed. Find the average of the rest (2 decimal places if needed).`, steps:[`Sum = ${n} × ${A} = ${n * A}`, `New sum = ${n * A} − ${x} = ${n * A - x}, for ${n - 1} numbers`, `${n * A - x} ÷ ${n - 1}`, `Answer: <b>${fmt(v, 2)}</b>`], ans:v, ansText:fmt(v, 2), kind:'remove', p:{n, A, x}}; }]});
defDrill('growth', {sec:'growth', title:'Interest', gens:[
  () => { const P = rnd(10, 200) * 500, r = pick([4, 5, 6, 7.5, 8, 9, 10, 12]), t = pick([2, 3, 4, 5, 1.5, 2.5]), I = P * r * t / 100, si = Math.random() < 0.5, v = si ? I : P + I;
    return {q:`Find the ${si ? 'simple interest' : 'amount (with simple interest)'} on ${mon(P)} at ${r}% p.a. for ${t} years.`, steps:[`SI = PRT/100 = ${fmt(P, 0)} × ${r} × ${t} ÷ 100 = ${mon(I)}`, si ? 'That is the interest.' : `Amount = ${mon(P)} + ${mon(I)}`, `Answer: <b>${mon(v)}</b>`], ans:v, ansText:mon(v), ph:'₹', kind:'si', p:{P, r, t}, si}; },
  () => { const k = pick([1, 1, 2, 4]), P = rnd(5, 80) * 1000, r = k === 1 ? pick([5, 8, 10, 12, 15, 20]) : pick([8, 10, 12, 16]), n = k === 1 ? rnd(2, 3) : pick([1, 2]), A = P * (1 + r / 100 / k) ** (n * k), ci = Math.random() < 0.5, v = ci ? A - P : A;
    const kw = {1:'annually', 2:'half-yearly', 4:'quarterly'}[k];
    return {q:`Find the ${ci ? 'compound interest' : 'amount'} on ${mon(P)} at ${r}% p.a. for ${n} year${n > 1 ? 's' : ''}, compounded ${kw} (to the nearest paisa).`, steps:[k > 1 ? `Per period: ${r}/${k} = ${fmt(r / k, 2)}%, for ${n} × ${k} = ${n * k} periods` : `${n} yearly periods at ${r}%`, `A = ${fmt(P, 0)} × ${fmt(1 + r / 100 / k, 4)}${sup2(n * k)} = ${mon(A)}`, ci ? `CI = A − P = ${mon(A)} − ${mon(P)}` : 'That is the amount.', `Answer: <b>${mon(v)}</b>`], ans:v, ansText:mon(v), ph:'₹', kind:'ci', p:{P, r, n}, k, ci}; },
  () => { const P = rnd(2, 100) * 1000, r = pick([4, 5, 6, 8, 10, 12, 15, 20]), v = P * (r / 100) ** 2;
    return {q:`Find the difference between the compound interest (compounded yearly) and the simple interest on ${mon(P)} at ${r}% p.a. for 2 years.`, steps:['For 2 years, CI − SI = P(r/100)²: the interest on the first year’s interest.', `${fmt(P, 0)} × ${fmt(r / 100, 2)}² = ${fmt(P, 0)} × ${fmt((r / 100) ** 2, 4)}`, `Answer: <b>${mon(v)}</b>`], ans:v, ansText:mon(v), ph:'₹', kind:'cisi', p:{P, r}}; },
  () => { const i = pick([6, 8, 10, 12, 16, 18]), k = pick([2, 4, 12]), v = ((1 + i / 100 / k) ** k - 1) * 100, kw = {2:'half-yearly', 4:'quarterly', 12:'monthly'}[k];
    return {q:`Find the effective annual rate of ${i}% p.a. compounded ${kw}, correct to 2 decimal places.`, steps:[`Rate per period = ${i}/${k} = ${fmt(i / k, 4)}%`, `(1 + ${fmt(i / 100 / k, 6)})${sup2(k)} − 1 = ${fmt(v / 100, 6)}`, `Answer: <b>${fmt(v, 2)}%</b>`], ans:v, ansText:fmt(v, 2) + '%', ph:'%', kind:'eff', p:{i}, k}; }]});
defDrill('cagr', {sec:'cagr', title:'CAGR & depreciation', gens:[
  () => { const r = pick([5, 10, 20, 25, 50]), n = r === 10 ? rnd(2, 4) : rnd(2, 3), SV = rnd(1, 60) * 10000, EV = Math.round(SV * (1 + r / 100) ** n * 100) / 100;
    return {q:`An investment grows from ${mon(SV)} to ${mon(EV)} in ${n} years. Find its CAGR.`, steps:[`EV/SV = ${fmt(EV / SV, 6)}`, `(${fmt(EV / SV, 6)})<sup>1/${n}</sup> = ${fmt(1 + r / 100, 4)}`, `CAGR = ${fmt(1 + r / 100, 4)} − 1`, `Answer: <b>${r}%</b>`], ans:r, ansText:r + '%', ph:'%', kind:'cagr', p:{SV, EV, n}}; },
  () => { const n = pick([4, 5, 6, 8, 10]), S = rnd(0, 20) * 1000, dep = rnd(2, 30) * 1000, C = S + n * dep, k = pick([0, 0, rnd(1, n - 1)]), v = k ? C - k * dep : dep;
    return {q:`A machine costs ${mon(C)}, has a scrap value of ${mon(S)} and a life of ${n} years. ${k ? `Using the straight-line method, find its book value after ${k} year${k > 1 ? 's' : ''}.` : 'Find the yearly depreciation by the straight-line method.'}`, steps:[`Yearly depreciation = (${mon(C)} − ${mon(S)}) ÷ ${n} = ${mon(dep)}`, k ? `Book value = ${mon(C)} − ${k} × ${mon(dep)}` : 'The same amount is written off every year.', `Answer: <b>${mon(v)}</b>`], ans:v, ansText:mon(v), ph:'₹', kind:'slm', p:{C, S, n, k}}; },
  () => { const C = rnd(1, 50) * 10000, d = pick([10, 15, 20, 25]), k = rnd(2, 3), v = C * (1 - d / 100) ** k;
    return {q:`A machine bought for ${mon(C)} is depreciated at ${d}% a year on the written-down value. Find its book value after ${k} years.`, steps:[`Each year the value is multiplied by ${fmt(1 - d / 100, 2)}.`, `${fmt(C, 0)} × ${fmt(1 - d / 100, 2)}${sup2(k)} = ${fmt(C, 0)} × ${fmt((1 - d / 100) ** k, 6)}`, `Answer: <b>${mon(v)}</b>`], ans:v, ansText:mon(v), ph:'₹', kind:'wdv', p:{C, d, k}}; },
  () => { const P0 = rnd(10, 99) * 1000, r = pick([2, 4, 5, 10]), n = rnd(2, 3), up = Math.random() < 0.6, m = 1 + (up ? r : -r) / 100, v = P0 * m ** n;
    return {q:`A town has ${fmt(P0, 0)} people. Its population ${up ? 'grows' : 'falls'} by ${r}% a year. Find the population after ${n} years (2 decimal places are fine).`, steps:[`Multiplier each year: ${fmt(m, 2)}`, `${fmt(P0, 0)} × ${fmt(m, 2)}${sup2(n)} = ${fmt(P0, 0)} × ${fmt(m ** n, 6)}`, `Answer: <b>${fmt(v, 2)}</b>`], ans:v, ansText:fmt(v, 2), kind:'pop', p:{P0, r, n}, up}; },
  () => { const r = pick([5, 6, 8, 10, 12, 15]), f = pick([2, 3, 1.5]), SV = rnd(1, 50) * 10000, EV = SV * f, v = Math.log(f) / Math.log(1 + r / 100);
    return {q:`Sales grow at a CAGR of ${r}%. How many years will they take to grow from ${mon(SV)} to ${mon(EV)}? (2 decimal places)`, steps:[`${mon(SV)} × ${fmt(1 + r / 100, 2)}ⁿ = ${mon(EV)} ⇒ ${fmt(1 + r / 100, 2)}ⁿ = ${f}`, `n = log ${f} ÷ log ${fmt(1 + r / 100, 2)} = ${fmt(Math.log10(f), 5)} ÷ ${fmt(Math.log10(1 + r / 100), 5)}`, `Answer: <b>${fmt(v, 2)} years</b>`], ans:v, ansText:fmt(v, 2) + ' years', ph:'years', kind:'yrs', p:{SV, EV, r}}; }]});

/* =========================================================================================
   QUIZ BANK and READINESS CHECK
   ========================================================================================= */
const ARO = ['Both A and R are true, and R explains A', 'Both are true, but R does not explain A', 'A is true, R is false', 'A is false, R is true'];
QZ.bank = [
  {q:'45 : 60 in its simplest form is', opts:['3 : 4', '4 : 3', '9 : 12', '15 : 20'], a:0, why:'The HCF of 45 and 60 is 15. 9 : 12 and 15 : 20 are equal ratios, but not in the simplest form.'},
  {q:'₹900 is divided in the ratio 4 : 5. The larger share is', opts:['₹500', '₹400', '₹450', '₹720'], a:0, why:'One part = 900 ÷ 9 = 100, so the shares are ₹400 and ₹500.'},
  {q:'A : B = 2 : 3 and B : C = 4 : 5. Then A : C = ?', opts:['8 : 15', '2 : 5', '10 : 12', '3 : 10'], a:0, why:'A/C = (2/3) × (4/5) = 8/15.'},
  {q:'1 hour : 15 minutes = ?', opts:['4 : 1', '1 : 15', '15 : 1', '1 : 4'], a:0, why:'Same unit first: 60 minutes : 15 minutes = 4 : 1.'},
  {q:'If a : b = 3 : 5, then (2a + b) : (a + 2b) = ?', opts:['11 : 13', '13 : 11', '1 : 1', '6 : 10'], a:0, why:'Put a = 3, b = 5: (6 + 5) : (3 + 10) = 11 : 13.'},
  {q:'The fourth proportional to 3, 5 and 12 is', opts:['20', '7.2', '36', '15'], a:0, why:'3 : 5 = 12 : x ⇒ x = 5 × 12 ÷ 3 = 20.'},
  {q:'The mean proportional between 9 and 16 is', opts:['12', '12.5', '144', '25'], a:0, why:'x² = 9 × 16 = 144 ⇒ x = 12. (12.5 is the ordinary average, not the mean proportional.)'},
  {q:'A car uses 8 litres of petrol for 120 km. For 210 km it needs', opts:['14 litres', '12 litres', '15 litres', '16 litres'], a:0, why:'Direct proportion: 8/120 × 210 = 14 litres.'},
  {q:'A: 12 men build a wall in 6 days, so 6 men build it in 3 days.<br>R: the number of men and the number of days are in inverse proportion.', type:'Assertion–Reason', opts:ARO, a:3, why:'R is true: fewer men take longer. By R, 6 men need 12 × 6 ÷ 6 = 12 days, not 3. So A is false.'},
  {q:'20% of 35% of 400 = ?', opts:['28', '55', '140', '220'], a:0, why:'35% of 400 = 140, and 20% of 140 = 28.'},
  {q:'3/8 as a percentage is', opts:['37.5%', '38%', '3.75%', '26.7%'], a:0, why:'3 ÷ 8 = 0.375 = 37.5%.'},
  {q:'60 is 150% of', opts:['40', '90', '60', '100'], a:0, why:'1.5 × N = 60 ⇒ N = 40.'},
  {q:'The price of a good rises by 10% and the quantity demanded falls by 15%. The price elasticity of demand is', type:'Bridge to Economics', opts:['1.5 (elastic)', '0.67 (inelastic)', '1.5 (inelastic)', '25'], a:0, why:'Elasticity = % change in quantity ÷ % change in price = 15 ÷ 10 = 1.5. Above 1 means elastic.'},
  {q:'A basket cost ₹1,200 in the base year and ₹1,500 now. The simple aggregative price index is', type:'Bridge to Economics', opts:['125', '25', '80', '300'], a:0, why:'1,500 ÷ 1,200 × 100 = 125: prices are 25% higher.'},
  {q:'A price goes from ₹50 to ₹60. The percentage increase is', opts:['20%', '16.67%', '10%', '120%'], a:0, why:'10 ÷ 50 × 100 = 20%. (16.67% would be dividing by the new price.)'},
  {q:'A price falls by 25% and then rises by 25%. Overall it has', opts:['fallen by 6.25%', 'not changed', 'risen by 6.25%', 'fallen by 0.625%'], a:0, why:'0.75 × 1.25 = 0.9375: a fall of 6.25%.'},
  {q:'A rise of 10% followed by another rise of 10% is a total rise of', opts:['21%', '20%', '1%', '11%'], a:0, why:'1.1 × 1.1 = 1.21. The second 10% is of the bigger amount.'},
  {q:'After a 20% raise a salary is ₹36,000. Before the raise it was', opts:['₹30,000', '₹28,800', '₹28,000', '₹32,000'], a:0, why:'36,000 ÷ 1.2 = ₹30,000. Taking 20% off ₹36,000 (₹28,800) uses the wrong base.'},
  {q:'A town of 10,000 grows by 5% a year. After 2 years its population is', opts:['11,025', '11,000', '10,500', '11,050'], a:0, why:'10,000 × 1.05² = 10,000 × 1.1025 = 11,025.'},
  {q:'A: a rise from 40 to 50 is 25%, and a fall from 50 to 40 is 20%.<br>R: a percentage change is measured from the original value.', type:'Assertion–Reason', opts:ARO, a:0, why:'10/40 = 25% and 10/50 = 20%. The different bases explain the different answers.'},
  {q:'CP ₹400, SP ₹500. The profit per cent is', opts:['25%', '20%', '100%', '80%'], a:0, why:'100 ÷ 400 × 100 = 25%. Profit % is on the cost price.'},
  {q:'An article sold for ₹450 at a loss of 10% cost', opts:['₹500', '₹495', '₹405', '₹460'], a:0, why:'CP × 0.9 = 450 ⇒ CP = ₹500.'},
  {q:'Marked ₹1,200, sold for ₹960. The discount is', opts:['20%', '25%', '240%', '80%'], a:0, why:'240 ÷ 1,200 × 100 = 20%. Discount % is on the marked price.'},
  {q:'Successive discounts of 30% and 20% equal one discount of', opts:['44%', '50%', '56%', '6%'], a:0, why:'0.7 × 0.8 = 0.56, so you pay 56%: a 44% discount.'},
  {q:'Taxable value ₹5,000, GST 18%, sale within the state. The SGST is', type:'Case', opts:['₹450', '₹900', '₹9', '₹1,800'], a:0, why:'Within a state, 18% splits into CGST 9% + SGST 9%. 9% of 5,000 = ₹450.'},
  {q:'A price of ₹2,100 includes 5% GST. The GST in it is', opts:['₹100', '₹105', '₹95', '₹2,000'], a:0, why:'2,100 × 5/105 = ₹100; the taxable value is ₹2,000.'},
  {q:'Goods are marked 25% above cost and sold at a 20% discount. The result is', opts:['no profit, no loss', '5% profit', '5% loss', '45% profit'], a:0, why:'1.25 × 0.8 = 1, so SP = CP exactly.'},
  {q:'A: the GST inside a price of ₹1,180 (at 18%) is ₹180.<br>R: the tax inside an inclusive price P at r% is P × r/(100 + r).', type:'Assertion–Reason', opts:ARO, a:0, why:'1,180 × 18/118 = 180. A is worked out directly with R.'},
  {q:'54 km/h in m/s is', opts:['15', '20', '194.4', '5.4'], a:0, why:'54 × 5/18 = 15.'},
  {q:'A train 300 m long at 90 km/h passes a signal pole in', opts:['12 s', '3.33 s', '20 s', '30 s'], a:0, why:'90 km/h = 25 m/s; 300 ÷ 25 = 12 s.'},
  {q:'You go to a place at 30 km/h and come back at 60 km/h. The average speed is', opts:['40 km/h', '45 km/h', '50 km/h', '36 km/h'], a:0, why:'2 × 30 × 60 ÷ 90 = 40 km/h.'},
  {q:'Two trains 450 km apart run towards each other at 70 and 80 km/h. They meet after', opts:['3 h', '2 h', '4.5 h', '30 h'], a:0, why:'Relative speed 150 km/h; 450 ÷ 150 = 3 h.'},
  {q:'A boat goes 16 km/h downstream and 10 km/h upstream. The stream flows at', type:'Bridge to Class 12 Ch 1', opts:['3 km/h', '13 km/h', '6 km/h', '26 km/h'], a:0, why:'Stream = ½(16 − 10) = 3. (13 km/h is the boat in still water.)'},
  {q:'A does a job in 20 days and B in 30 days. Together they need', opts:['12 days', '25 days', '50 days', '10 days'], a:0, why:'1/20 + 1/30 = 1/12.'},
  {q:'Pipe A fills a tank in 10 h; pipe B empties it in 15 h. With both open the tank fills in', opts:['30 h', '6 h', '25 h', '5 h'], a:0, why:'1/10 − 1/15 = 1/30.'},
  {q:'A is twice as efficient as B. Together they finish a job in 12 days. A alone takes', opts:['18 days', '24 days', '36 days', '6 days'], a:0, why:'A’s rate = 2 × B’s. Together 3 B-rates = 1/12, so B = 1/36 and A = 1/18.'},
  {q:'A class of 40 averages 50 marks and another of 60 averages 60. The combined average is', opts:['56', '55', '54', '57.5'], a:0, why:'(2,000 + 3,600) ÷ 100 = 56.'},
  {q:'To get a ₹26 mixture from items at ₹20 and ₹30, mix cheaper : dearer as', opts:['2 : 3', '3 : 2', '1 : 1', '4 : 1'], a:0, why:'(30 − 26) : (26 − 20) = 4 : 6 = 2 : 3. The mean is nearer ₹30, so more of the dearer one.'},
  {q:'A: rice at ₹40 and ₹55 a kg must be mixed 2 : 1 to sell at ₹45.<br>R: cheaper : dearer = (d − m) : (m − c).', type:'Assertion–Reason', opts:ARO, a:0, why:'(55 − 45) : (45 − 40) = 10 : 5 = 2 : 1, found with R.'},
  {q:'The simple interest on ₹5,000 at 8% p.a. for 3 years is', opts:['₹1,200', '₹1,260', '₹400', '₹6,200'], a:0, why:'5,000 × 8 × 3 ÷ 100 = 1,200. (₹6,200 is the amount.)'},
  {q:'The compound interest on ₹10,000 at 10% p.a. for 3 years (yearly) is', opts:['₹3,310', '₹3,000', '₹13,310', '₹3,100'], a:0, why:'10,000 × 1.331 = 13,310, so CI = 3,310.'},
  {q:'The effective rate of 10% p.a. compounded half-yearly is', opts:['10.25%', '10%', '20%', '10.5%'], a:0, why:'1.05² − 1 = 0.1025.'},
  {q:'A sum doubles in 5 years at simple interest. The rate is', opts:['20%', '10%', '14.87%', '25%'], a:0, why:'Interest = P in 5 years ⇒ 100% ÷ 5 = 20% a year. (14.87% is the compound rate.)'},
  {q:'₹1,000 grows to ₹1,331 in 3 years. The CAGR is', type:'Bridge to Class 12 Ch 9', opts:['10%', '11.03%', '33.1%', '9%'], a:0, why:'1.331 = 1.1³, so 10%. 33.1% ÷ 3 = 11.03% ignores compounding.'},
  {q:'Cost ₹60,000, scrap ₹6,000, life 9 years. Straight-line depreciation a year is', opts:['₹6,000', '₹6,666.67', '₹5,400', '₹7,333.33'], a:0, why:'(60,000 − 6,000) ÷ 9 = ₹6,000.'},
  {q:'₹50,000 at 10% a year on the written-down value. The book value after 2 years is', type:'Bridge to Accountancy', opts:['₹40,500', '₹40,000', '₹45,000', '₹41,000'], a:0, why:'50,000 × 0.9² = 40,500. (₹40,000 would be straight-line at ₹5,000 a year.)'},
  {q:'A: sales growing from 100 to 144 in 2 years is a CAGR of 22%.<br>R: CAGR = (EV/SV)<sup>1/n</sup> − 1.', type:'Assertion–Reason', opts:ARO, a:3, why:'By R, (1.44)<sup>1/2</sup> − 1 = 1.2 − 1 = 20%, not 22%. So A is false and R is true.'}];
const READY = [
  {s:'ratio', q:'₹500 is shared in the ratio 2 : 3. The smaller share is', opts:['₹200', '₹300', '₹250', '₹100'], a:0, why:'One part = 500 ÷ 5 = 100; the smaller share is 2 parts = ₹200.'},
  {s:'prop', q:'5 pens cost ₹60. 8 pens cost', opts:['₹96', '₹63', '₹100', '₹480'], a:0, why:'1 pen = ₹12, so 8 pens = ₹96.'},
  {s:'pct', q:'25% of 84 = ?', opts:['21', '25', '42', '336'], a:0, why:'25% = 1/4, and 84 ÷ 4 = 21.'},
  {s:'pct', q:'18 out of 24 as a percentage is', opts:['75%', '18%', '43%', '133%'], a:0, why:'18/24 = 3/4 = 75%.'},
  {s:'pchg', q:'From 80 to 100 is an increase of', opts:['25%', '20%', '80%', '125%'], a:0, why:'20 ÷ 80 × 100 = 25%.'},
  {s:'pchg', q:'+10% followed by −10% is a net change of', opts:['−1%', '0%', '+1%', '−10%'], a:0, why:'1.1 × 0.9 = 0.99.'},
  {s:'money', q:'Bought for ₹500 and sold for ₹600. The profit is', opts:['20%', '16.67%', '100%', '10%'], a:0, why:'100 ÷ 500 × 100 = 20% (on the cost price).'},
  {s:'money', q:'₹1,050 includes 5% GST. The GST is', opts:['₹50', '₹52.50', '₹105', '₹5'], a:0, why:'1,050 × 5/105 = ₹50.'},
  {s:'rate', q:'36 km/h = ? m/s', opts:['10', '129.6', '20', '3.6'], a:0, why:'36 × 5/18 = 10.'},
  {s:'work', q:'A does a job in 6 days and B in 3 days. Together they take', opts:['2 days', '4.5 days', '9 days', '3 days'], a:0, why:'1/6 + 1/3 = 1/2 of the job a day, so 2 days.'},
  {s:'avg', q:'2 kg at ₹30 is mixed with 3 kg at ₹40. The mixture costs', opts:['₹36/kg', '₹35/kg', '₹34/kg', '₹70/kg'], a:0, why:'(60 + 120) ÷ 5 = ₹36.'},
  {s:'growth', q:'The compound interest on ₹1,000 at 10% for 2 years (yearly) is', opts:['₹210', '₹200', '₹1,210', '₹100'], a:0, why:'1,000 × 1.21 − 1,000 = ₹210.'},
  {s:'cagr', q:'100 grows to 121 in 2 years. The CAGR is', opts:['10%', '10.5%', '21%', '11%'], a:0, why:'121/100 = 1.21 = 1.1².'}].map(mixQ);

/* ==== F2 UPGRADE: worked-example dropdowns + commerce cards (2026-12-06) ====
   Every tool section gets a dropdown of worked examples under its playground (Core skills · Commerce · Exam, plus endless
   new ones from the drill); picking one loads it into the playground and reveals the steps one at a time. Then a
   "Commerce in action" panel. `chk` = the problem written for Python/SymPy; tests/verifyF02.py recomputes every example:
   {n, v} one number · {nl: [...], v: [...]} several numbers · {b, s} a true comparison whose answer text s is shown. */
XBTAG.Core = 'Core skills';
const XI = (t, tag, q, steps, chk, o = {}) => Object.assign({t, tag, q, steps, chk}, o);
const S2 = set => ({set});
const F2X = {};

F2X.ratio = [
  XI('Divide ₹1,200 in 2 : 3', 'Core', 'Divide ₹1,200 between A and B in the ratio 2 : 3.', ['Total parts = 2 + 3 = 5.', 'One part = 1,200 ÷ 5 = ₹240.', 'A = 2 × 240 = ₹480; B = 3 × 240 = ₹720. Check: 480 + 720 = 1,200 ✓', 'Answer: <b>A ₹480, B ₹720</b>'], {nl:['1200*Rational(2,5)', '1200*Rational(3,5)'], v:[480, 720]}, S2({raA:2, raB:3, raK:0, raT:1200})),
  XI('Simplify 45 : 60', 'Core', 'Write 45 : 60 in its simplest form.', ['HCF of 45 and 60 is 15.', '45 ÷ 15 = 3 and 60 ÷ 15 = 4.', 'A ratio does not change when both terms are divided by the same number.', 'Answer: <b>3 : 4</b>'], {nl:['45/gcd(45,60)', '60/gcd(45,60)'], v:[3, 4]}),
  XI('₹1,800 in 2 : 3 : 4', 'Core', 'Share ₹1,800 among A, B and C in the ratio 2 : 3 : 4.', ['Total parts = 9; one part = 1,800 ÷ 9 = ₹200.', 'A = 400, B = 600, C = 800.', 'Check: 400 + 600 + 800 = 1,800 ✓', 'Answer: <b>₹400, ₹600, ₹800</b>'], {nl:['1800*Rational(2,9)', '1800*Rational(3,9)', '1800*Rational(4,9)'], v:[400, 600, 800]}, S2({raA:2, raB:3, raK:4, raT:1800})),
  XI('Join A : B = 2 : 3 and B : C = 4 : 5', 'Core', 'If A : B = 2 : 3 and B : C = 4 : 5, find A : B : C.', ['B is 3 in the first ratio and 4 in the second: make it the LCM, 12.', 'A : B = 2 : 3 = 8 : 12 (× 4); B : C = 4 : 5 = 12 : 15 (× 3).', 'Read along: A : B : C = 8 : 12 : 15.', 'Answer: <b>8 : 12 : 15</b>'], {nl:['2*lcm(3,4)/3', 'lcm(3,4)', '5*lcm(3,4)/4'], v:[8, 12, 15]}, S2({cb0:2, cb1:3, cb2:4, cb3:5})),
  XI('2.5 kg to 750 g', 'Core', 'Find the ratio of 2.5 kg to 750 g.', ['Same units first: 2.5 kg = 2,500 g.', '2,500 : 750. HCF = 250.', '= 10 : 3.', 'Answer: <b>10 : 3</b>'], {nl:['2500/gcd(2500,750)', '750/gcd(2500,750)'], v:[10, 3]}),
  XI('Ratio 5 : 7, sum 96', 'Core', 'Two numbers are in the ratio 5 : 7 and add to 96. Find them.', ['12 parts make 96, so one part = 8.', '5 × 8 = 40 and 7 × 8 = 56.', 'Check: 40 + 56 = 96 and 40 : 56 = 5 : 7 ✓', 'Answer: <b>40 and 56</b>'], {nl:['96*Rational(5,12)', '96*Rational(7,12)'], v:[40, 56]}, S2({raA:5, raB:7, raK:0, raT:96})),
  XI('Which is greater: 3 : 4 or 5 : 7?', 'Core', 'Which ratio is greater, 3 : 4 or 5 : 7?', ['Write as fractions: 3/4 and 5/7.', 'Cross-multiply: 3 × 7 = 21 and 5 × 4 = 20.', '21 > 20, so 3/4 > 5/7.', 'Answer: <b>3 : 4</b> is greater'], {b:'Rational(3,4) > Rational(5,7)', s:'3 : 4'}),
  XI('Duplicate ratio of 3 : 5', 'Core', 'Find the duplicate ratio of 3 : 5.', ['Duplicate ratio = the ratio of the squares.', '3² : 5².', '= 9 : 25.', 'Answer: <b>9 : 25</b>'], {nl:['3**2', '5**2'], v:[9, 25]}),
  XI('A : B = 3 : 4, B : C = 6 : 7 ⇒ A : C', 'Exam', 'If A : B = 3 : 4 and B : C = 6 : 7, find A : C.', ['A/C = (A/B) × (B/C) = 3/4 × 6/7.', '= 18/28 = 9/14.', 'So A : C = 9 : 14.', 'Answer: <b>9 : 14</b>'], {nl:['numer(Rational(3*6,4*7))', 'denom(Rational(3*6,4*7))'], v:[9, 14]}, S2({cb0:3, cb1:4, cb2:6, cb3:7})),
  XI('What to add to 5 and 9 to make 3 : 4?', 'Exam', 'What number must be added to each of 5 and 9 so that they are in the ratio 3 : 4?', ['(5 + x) : (9 + x) = 3 : 4.', 'Cross-multiply: 4(5 + x) = 3(9 + x) ⇒ 20 + 4x = 27 + 3x.', 'x = 7. Check: 12 : 16 = 3 : 4 ✓', 'Answer: <b>7</b>'], {n:'solve(4*(5+x)-3*(9+x), x)[0]', v:7}),
  XI('Incomes 3 : 2, spending 5 : 3, both save ₹2,000', 'Exam', 'The incomes of A and B are in the ratio 3 : 2 and their spending in the ratio 5 : 3. Each saves ₹2,000. Find their incomes.', ['Incomes 3k, 2k; spending 5m, 3m: 3k − 5m = 2,000 and 2k − 3m = 2,000.', '× 2 and × 3: 6k − 10m = 4,000 and 6k − 9m = 6,000 ⇒ m = 2,000.', '3k = 2,000 + 10,000 ⇒ k = 4,000.', 'Answer: <b>A ₹12,000, B ₹8,000</b>'], {nl:['3*solve([3*x-5*y-2000, 2*x-3*y-2000], [x, y])[x]', '2*solve([3*x-5*y-2000, 2*x-3*y-2000], [x, y])[x]'], v:[12000, 8000]}),
  XI('Partners share profit by capital', 'Commerce', 'A invests ₹60,000 and B ₹90,000 in a business for the whole year. The profit is ₹50,000. Share it.', ['Capital ratio 60,000 : 90,000 = 2 : 3.', '5 parts make 50,000: one part = ₹10,000.', 'A = 20,000, B = 30,000.', 'Answer: <b>A ₹20,000, B ₹30,000</b>'], {nl:['50000*Rational(60000,150000)', '50000*Rational(90000,150000)'], v:[20000, 30000]}, Object.assign(S2({raA:2, raB:3, raK:0, raT:50000}), {biz:'Partnership deeds (Accountancy, Class 12) usually share profit in the capital ratio when nothing else is agreed.'})),
  XI('Capital × time', 'Commerce', 'A invests ₹40,000 for 12 months and B ₹60,000 for 6 months. Share a profit of ₹28,000.', ['Weight each capital by its time: 40,000 × 12 = 4,80,000 and 60,000 × 6 = 3,60,000.', 'Ratio 4,80,000 : 3,60,000 = 4 : 3. One part = 28,000 ÷ 7 = 4,000.', 'A = 16,000, B = 12,000.', 'Answer: <b>A ₹16,000, B ₹12,000</b>'], {nl:['28000*Rational(480000,840000)', '28000*Rational(360000,840000)'], v:[16000, 12000]}, Object.assign(S2({raA:4, raB:3, raK:0, raT:28000}), {biz:'Money that stays in the business longer earns more: profit is shared by capital × months.'})),
  XI('Current ratio', 'Commerce', 'A firm has current assets of ₹3,00,000 and current liabilities of ₹1,50,000. Find its current ratio.', ['Current ratio = current assets : current liabilities.', '3,00,000 : 1,50,000.', 'Divide both by 1,50,000: 2 : 1.', 'Answer: <b>2 : 1</b>'], {nl:['300000/150000', '1'], v:[2, 1]}, {biz:'Banks check the current ratio before lending: about 2 : 1 means the firm can pay its short-term bills comfortably.'}),
  XI('Bonus by salary 5 : 4 : 3', 'Commerce', 'A bonus pool of ₹36,000 is shared by three staff in the ratio of their salaries, 5 : 4 : 3. Find each share.', ['12 parts; one part = 36,000 ÷ 12 = ₹3,000.', '5 × 3,000 = 15,000; 4 × 3,000 = 12,000; 3 × 3,000 = 9,000.', 'Check: 36,000 ✓', 'Answer: <b>₹15,000, ₹12,000, ₹9,000</b>'], {nl:['36000*Rational(5,12)', '36000*Rational(4,12)', '36000*Rational(3,12)'], v:[15000, 12000, 9000]}, Object.assign(S2({raA:5, raB:4, raK:3, raT:36000}), {biz:'Bonuses, commissions and overheads are routinely shared in a fixed ratio.'}))];

F2X.prop = [
  XI('6 pens cost ₹90: 10 pens?', 'Core', '6 pens cost ₹90. What do 10 pens cost?', ['Direct proportion: more pens, more cost.', 'One pen = 90 ÷ 6 = ₹15.', '10 pens = 10 × 15 = ₹150.', 'Answer: <b>₹150</b>'], {n:'Rational(90,6)*10', v:150}, S2({umT:'d', umA:6, umC0:90, umB:10})),
  XI('12 workers, 15 days: 20 workers?', 'Core', '12 workers finish a job in 15 days. How long would 20 workers take?', ['Inverse proportion: more workers, fewer days.', 'The job is 12 × 15 = 180 worker-days.', '180 ÷ 20 = 9 days.', 'Answer: <b>9 days</b>'], {n:'Rational(12*15,20)', v:9}, S2({umT:'i', umA:12, umC0:15, umB:20})),
  XI('Pens at ₹12 each: y = 12x', 'Core', 'Pens cost ₹12 each. Find the cost of 4 pens and say which kind of proportion this is.', ['Cost y = kx with k = 12: a straight line through the origin.', 'y = 12 × 4 = 48.', 'Double the pens, double the cost: direct proportion.', 'Answer: <b>₹48 (direct proportion)</b>'], {n:'12*4', v:48}, S2({ppT:'d', ppK:12, ppX:4})),
  XI('24 worker-days shared by 8', 'Core', 'A job needs 24 worker-days. How many days do 8 workers take?', ['Days y = k/x with k = 24: a curve that falls as x grows.', 'y = 24 ÷ 8 = 3.', 'x × y stays 24: inverse proportion.', 'Answer: <b>3 days</b>'], {n:'Rational(24,8)', v:3}, S2({ppT:'i', ppK:24, ppX:8})),
  XI('Fourth proportional to 4, 6, 10', 'Core', 'Find the fourth proportional to 4, 6 and 10.', ['4 : 6 = 10 : x.', 'Product of the extremes = product of the means: 4x = 60.', 'x = 15.', 'Answer: <b>15</b>'], {n:'solve(4*x-6*10, x)[0]', v:15}),
  XI('Mean proportional of 4 and 9', 'Core', 'Find the mean proportional of 4 and 9.', ['4 : x = x : 9 ⇒ x² = 36.', 'x = √36.', '= 6.', 'Answer: <b>6</b>'], {n:'sqrt(4*9)', v:6}),
  XI('Third proportional to 3 and 6', 'Core', 'Find the third proportional to 3 and 6.', ['3 : 6 = 6 : x.', '3x = 36.', 'x = 12.', 'Answer: <b>12</b>'], {n:'solve(3*x-36, x)[0]', v:12}),
  XI('Fuel for 450 km', 'Core', 'A car uses 8 litres of fuel for 120 km. How much does it need for 450 km?', ['Direct: per km = 8 ÷ 120 litres.', '450 km: 8 × 450 ÷ 120.', '= 30 litres.', 'Answer: <b>30 litres</b>'], {n:'Rational(8*450,120)', v:30}),
  XI('15 men, 28 days: 20 men?', 'Exam', '15 men can reap a field in 28 days. In how many days can 20 men reap it?', ['Inverse: 15 × 28 = 420 man-days.', '420 ÷ 20 = 21.', 'Fewer days with more men ✓', 'Answer: <b>21 days</b>'], {n:'Rational(15*28,20)', v:21}, S2({umT:'i', umA:15, umC0:28, umB:20})),
  XI('x varies inversely as y', 'Exam', 'x varies inversely as y, and x = 6 when y = 4. Find x when y = 8.', ['xy = k = 6 × 4 = 24.', 'x = 24 ÷ 8.', '= 3.', 'Answer: <b>x = 3</b>'], {n:'Rational(6*4,8)', v:3}, S2({ppT:'i', ppK:24, ppX:8})),
  XI('Machines and hours together', 'Exam', '5 machines make 400 items in 8 hours. How many items do 8 machines make in 6 hours?', ['Items ∝ machines × hours.', '400 × (8/5) × (6/8).', '= 400 × 1.6 × 0.75 = 480.', 'Answer: <b>480 items</b>'], {n:'400*Rational(8,5)*Rational(6,8)', v:480}),
  XI('Catering: rice for 150 guests', 'Commerce', 'A caterer uses 4 kg of rice for 25 guests. How much for 150 guests?', ['Direct: 150 is 6 times 25.', '4 × 6 = 24.', 'Or per guest: 4 ÷ 25 = 0.16 kg, × 150 = 24 kg.', 'Answer: <b>24 kg</b>'], {n:'Rational(4*150,25)', v:24}, {biz:'Recipes, materials and raw-material orders scale in direct proportion to the number of orders.'}),
  XI('Currency conversion', 'Commerce', 'At $1 = ₹84, how many dollars does ₹10,500 buy?', ['Direct proportion: ₹84 per dollar.', '10,500 ÷ 84.', '= 125.', 'Answer: <b>$125</b>'], {n:'Rational(10500,84)', v:125}, {biz:'Importers, exporters and travellers convert at a fixed rate: a unitary-method calculation.'}),
  XI('Vans needed to finish in 4 hours', 'Commerce', '6 delivery vans clear the day\'s orders in 10 hours. How many vans finish them in 4 hours?', ['Inverse: 6 × 10 = 60 van-hours.', '60 ÷ 4 = 15.', '15 vans (the playground shows 15 vans taking 4 hours).', 'Answer: <b>15 vans</b>'], {n:'Rational(6*10,4)', v:15}, Object.assign(S2({umT:'i', umA:6, umC0:10, umB:15}), {biz:'Staffing and fleet planning: the same work spread over more people or vehicles takes proportionally less time.'})),
  XI('Wages for 12 workers over 10 days', 'Commerce', '8 workers earn ₹28,800 in 6 days. What do 12 workers earn in 10 days at the same rate?', ['Per worker-day: 28,800 ÷ (8 × 6) = ₹600.', '12 × 10 = 120 worker-days.', '120 × 600 = ₹72,000.', 'Answer: <b>₹72,000</b>'], {n:'Rational(28800,8*6)*12*10', v:72000}, {biz:'Labour budgets are built on cost per worker-day.'})];

F2X.pct = [
  XI('37.5% of 640', 'Core', 'Find 37.5% of 640.', ['37.5% = 3/8.', '640 ÷ 8 = 80; × 3 = 240.', 'Fractions you know by heart make this mental maths.', 'Answer: <b>240</b>'], {n:'Rational(375,1000)*640', v:240}, S2({pcP:37.5, pcY:640})),
  XI('12.5% of 480', 'Core', 'Find 12.5% of 480.', ['12.5% = 1/8.', '480 ÷ 8 = 60.', '', 'Answer: <b>60</b>'].filter(Boolean), {n:'Rational(125,1000)*480', v:60}, S2({pcP:12.5, pcY:480})),
  XI('40 out of 250 as a percentage', 'Core', 'What percentage of 250 is 40?', ['40/250 × 100.', '= 4,000 ÷ 250.', '= 16.', 'Answer: <b>16%</b>'], {n:'Rational(40,250)', v:0.16}, S2({pcP:16, pcY:250})),
  XI('30 is 15% of what?', 'Core', '30 is 15% of which number?', ['15% of y = 30 ⇒ 0.15y = 30.', 'y = 30 ÷ 0.15.', '= 200.', 'Answer: <b>200</b>'], {n:'30/Rational(15,100)', v:200}, S2({pcP:15, pcY:200})),
  XI('3/8 as a percentage', 'Core', 'Write 3/8 as a percentage.', ['× 100: 300/8.', '= 37.5.', 'So 3/8 = 37.5%.', 'Answer: <b>37.5%</b>'], {n:'Rational(3,8)', v:0.375}),
  XI('20% of 30% of 500', 'Core', 'Find 20% of 30% of 500.', ['30% of 500 = 150.', '20% of 150 = 30.', 'Same as 0.2 × 0.3 × 500 = 0.06 × 500.', 'Answer: <b>30</b>'], {n:'Rational(20,100)*Rational(30,100)*500', v:30}),
  XI('66⅔% of 270', 'Core', 'Find 66⅔% of 270.', ['66⅔% = 2/3.', '270 ÷ 3 = 90; × 2 = 180.', '', 'Answer: <b>180</b>'].filter(Boolean), {n:'Rational(2,3)*270', v:180}),
  XI('18% of 50 or 50% of 18?', 'Exam', 'Which is greater: 18% of 50 or 50% of 18?', ['18% of 50 = 18 × 50/100 = 9.', '50% of 18 = 50 × 18/100 = 9.', 'x% of y always equals y% of x.', 'Answer: <b>they are equal (both 9)</b>'], {n:'Rational(18,100)*50', v:9}),
  XI('Pass mark of 33%', 'Exam', 'A student needs 33% to pass. She scores 125 marks and fails by 40 marks. Find the maximum marks.', ['Pass mark = 125 + 40 = 165.', '33% of M = 165 ⇒ M = 165 ÷ 0.33.', '= 500.', 'Answer: <b>500</b>'], {n:'(125+40)/Rational(33,100)', v:500}),
  XI('Election won by 2,400 votes', 'Exam', 'In a two-person election the winner gets 58% of the votes and wins by 2,400. How many votes were cast?', ['Loser gets 42%; the margin is 58% − 42% = 16%.', '16% of V = 2,400 ⇒ V = 2,400 ÷ 0.16.', '= 15,000.', 'Answer: <b>15,000 votes</b>'], {n:'2400/Rational(16,100)', v:15000}),
  XI('TDS of 10% on a fee', 'Commerce', 'A consultant\'s fee is ₹45,000 and the client deducts 10% TDS. How much is deducted and how much is paid?', ['10% of 45,000 = 4,500.', 'Paid = 45,000 − 4,500 = 40,500.', 'The 4,500 goes to the government against the consultant\'s tax.', 'Answer: <b>₹4,500 deducted, ₹40,500 paid</b>'], {nl:['45000*Rational(10,100)', '45000*Rational(90,100)'], v:[4500, 40500]}, Object.assign(S2({pcP:10, pcY:45000}), {biz:'Tax deducted at source is a percentage taken out before payment: every invoice for professional services shows it.'})),
  XI('Sales commission 2.5%', 'Commerce', 'A salesperson earns 2.5% commission on sales of ₹3,60,000. Find the commission.', ['2.5% = 2.5/100 = 1/40.', '3,60,000 ÷ 40.', '= 9,000.', 'Answer: <b>₹9,000</b>'], {n:'360000*Rational(25,1000)', v:9000}, Object.assign(S2({pcP:2.5, pcY:360000}), {biz:'Commissions, brokerage and royalties are percentages of sales value.'})),
  XI('Market share', 'Commerce', 'A brand sold 1,800 of the 12,000 units sold in a town. Find its market share.', ['1,800/12,000 × 100.', '= 15.', 'So the brand has 15% of the market.', 'Answer: <b>15%</b>'], {n:'Rational(1800,12000)', v:0.15}, Object.assign(S2({pcP:15, pcY:12000}), {biz:'Marketing teams track share of the market, not just sales, to see if they are gaining on competitors.'})),
  XI('EMI as 35% of salary', 'Commerce', 'A bank allows a loan EMI of up to 35% of monthly salary. What is the limit on a salary of ₹60,000?', ['35% of 60,000.', '= 0.35 × 60,000.', '= 21,000.', 'Answer: <b>₹21,000 a month</b>'], {n:'60000*Rational(35,100)', v:21000}, Object.assign(S2({pcP:35, pcY:60000}), {biz:'Lenders cap EMIs as a percentage of income to keep repayments affordable.'}))];

F2X.pchg = [
  XI('+20% then −20%', 'Core', 'A price of ₹1,000 rises 20% and then falls 20%. Find the final price.', ['× 1.2: 1,200. × 0.8: 960.', 'Net multiplier 1.2 × 0.8 = 0.96.', 'A 4% fall overall, not 0%.', 'Answer: <b>₹960 (a 4% fall)</b>'], {nl:['1000*Rational(12,10)*Rational(8,10)', '1-Rational(12,10)*Rational(8,10)'], v:[960, 0.04]}, S2({chV:1000, ch1:20, ch2:-20, ch3:0})),
  XI('₹250 → ₹300', 'Core', 'A price rises from ₹250 to ₹300. Find the percentage increase.', ['Change = 50.', 'Divide by the <b>original</b>: 50/250 = 0.2.', '= 20%.', 'Answer: <b>20%</b>'], {n:'Rational(300-250,250)', v:0.2}),
  XI('80 → 68', 'Core', 'Sales fall from 80 units to 68 units. Find the percentage decrease.', ['Change = 12.', '12/80 = 0.15.', '= 15%.', 'Answer: <b>15% decrease</b>'], {n:'Rational(80-68,80)', v:0.15}),
  XI('Successive 10% and 20% increases', 'Core', 'A price rises 10% and then 20%. What single percentage increase is that?', ['Multiply the factors: 1.1 × 1.2 = 1.32.', 'Not 10 + 20 = 30%: the second rise acts on the new price.', 'Overall 32%.', 'Answer: <b>32%</b>'], {n:'Rational(11,10)*Rational(12,10)-1', v:0.32}, S2({chV:1000, ch1:10, ch2:20, ch3:0})),
  XI('After a 25% rise it is ₹500', 'Core', 'After a 25% rise a price is ₹500. What was it before?', ['New = 1.25 × old.', 'Old = 500 ÷ 1.25.', '= 400. (Not 500 − 25% of 500 = 375.)', 'Answer: <b>₹400</b>'], {n:'500/Rational(125,100)', v:400}, S2({rvF:500, rvR:25})),
  XI('After a 20% fall it is ₹640', 'Core', 'After a 20% fall a price is ₹640. Find the original price.', ['New = 0.8 × old.', 'Old = 640 ÷ 0.8.', '= 800.', 'Answer: <b>₹800</b>'], {n:'640/Rational(8,10)', v:800}, S2({rvF:640, rvR:-20})),
  XI('+10%, −10%, +10%', 'Core', 'Starting from ₹1,000, a price changes by +10%, −10% and +10%. Find the final price.', ['1,000 × 1.1 = 1,100; × 0.9 = 990; × 1.1 = 1,089.', 'Net factor 1.1 × 0.9 × 1.1 = 1.089.', 'An 8.9% rise overall.', 'Answer: <b>₹1,089</b>'], {n:'1000*Rational(11,10)**2*Rational(9,10)', v:1089}, S2({chV:1000, ch1:10, ch2:-10, ch3:10})),
  XI('A earns 25% more than B', 'Exam', 'A\'s salary is 25% more than B\'s. By what percentage is B\'s salary less than A\'s?', ['Let B = 100, then A = 125.', 'B is 25 less than A, measured against A: 25/125.', '= 0.2 = 20%.', 'Answer: <b>20%</b>'], {n:'Rational(25,125)', v:0.2}),
  XI('Price up 20%: cut consumption by?', 'Exam', 'The price of sugar rises 20%. By what percentage must a family cut its consumption to keep spending the same?', ['Spending = price × quantity must stay the same.', 'New quantity = 1/1.2 of the old, a cut of 0.2/1.2 = 1/6.', '1/6 = 16⅔%.', 'Answer: <b>16⅔% (16.67%)</b>'], {n:'Rational(20,120)', v:0.166667}),
  XI('Population 50,000 up 4% a year', 'Exam', 'A town of 50,000 grows 4% a year. Find its population after 2 years.', ['× 1.04 each year.', '50,000 × 1.04² = 50,000 × 1.0816.', '= 54,080.', 'Answer: <b>54,080</b>'], {n:'50000*Rational(104,100)**2', v:54080}),
  XI('Sales −20% then +20%', 'Commerce', 'Monthly sales fell 20% and then recovered by 20%. What is the net change?', ['0.8 × 1.2 = 0.96.', 'Sales are 96% of the original.', 'A 4% fall: a recovery of the same percentage does not undo a fall.', 'Answer: <b>−4% (a 4% fall)</b>'], {n:'Rational(8,10)*Rational(12,10)-1', v:-0.04}, Object.assign(S2({chV:1000, ch1:-20, ch2:20, ch3:0}), {biz:'Investors and managers are often fooled by this: −20% needs +25% to get back to the start.'})),
  XI('Inflation from a price index', 'Commerce', 'A consumer price index rose from 160 to 168 in a year. Find the inflation rate.', ['Change = 8.', '8/160 = 0.05.', '= 5%.', 'Answer: <b>5%</b>'], {n:'Rational(168-160,160)', v:0.05}, {biz:'Inflation is the percentage change of a price index (Economics, Class 11 Statistics). Wage settlements and RBI policy are based on it.'}),
  XI('Last year\'s revenue', 'Commerce', 'Revenue grew 12% to ₹5,60,000. What was it last year?', ['5,60,000 = 1.12 × last year.', 'Last year = 5,60,000 ÷ 1.12.', '= 5,00,000.', 'Answer: <b>₹5,00,000</b>'], {n:'560000/Rational(112,100)', v:500000}, Object.assign(S2({rvF:560000, rvR:12}), {biz:'Annual reports quote growth percentages; working back to last year\'s figure is a division.'})),
  XI('Share price −40% then +40%', 'Commerce', 'A ₹500 share falls 40% and then rises 40%. Find its price and the overall loss.', ['500 × 0.6 = 300; × 1.4 = 420.', 'Net factor 0.6 × 1.4 = 0.84.', 'A 16% loss overall.', 'Answer: <b>₹420 (a 16% loss)</b>'], {nl:['500*Rational(6,10)*Rational(14,10)', '1-Rational(6,10)*Rational(14,10)'], v:[420, 0.16]}, Object.assign(S2({chV:500, ch1:-40, ch2:40, ch3:0}), {biz:'Large falls need even larger rises to recover: the reason fund managers fear big losses.'}))];

F2X.money = [
  XI('Mark-up 25%, discount 10%', 'Core', 'An item costs ₹800. It is marked up 25% and sold at a 10% discount. Find the selling price and the profit %.', ['MP = 800 × 1.25 = 1,000.', 'SP = 1,000 × 0.9 = 900.', 'Profit = 100 on a cost of 800: 12.5%.', 'Answer: <b>SP ₹900, profit 12.5%</b>'], {nl:['800*Rational(125,100)*Rational(90,100)', '800*Rational(125,100)*Rational(90,100)/800-1'], v:[900, 0.125]}, S2({mnCP:800, mnU:25, mnD:10, mnG:0, mnS:'intra'})),
  XI('Bought ₹1,200, sold ₹1,500', 'Core', 'An article bought for ₹1,200 is sold for ₹1,500. Find the profit %.', ['Profit = 300.', 'Profit % is on <b>cost</b>: 300/1,200 × 100.', '= 25%.', 'Answer: <b>25%</b>'], {n:'Rational(300,1200)', v:0.25}),
  XI('Sold for ₹1,140 at a 5% loss', 'Core', 'An article is sold for ₹1,140 at a 5% loss. Find its cost price.', ['SP = 0.95 × CP.', 'CP = 1,140 ÷ 0.95.', '= 1,200.', 'Answer: <b>₹1,200</b>'], {n:'1140/Rational(95,100)', v:1200}),
  XI('Successive discounts 10% and 5%', 'Core', 'An item marked ₹2,000 gets successive discounts of 10% and 5%. Find the price paid.', ['2,000 × 0.9 = 1,800.', '1,800 × 0.95 = 1,710.', 'Same as one discount of 14.5%, not 15%.', 'Answer: <b>₹1,710</b>'], {n:'2000*Rational(9,10)*Rational(95,100)', v:1710}),
  XI('18% GST within the state', 'Core', 'A ₹1,000 item is sold within the state with 18% GST. Split the tax and find the invoice total.', ['GST = 18% of 1,000 = 180.', 'Within the state it splits equally: CGST 9% = 90, SGST 9% = 90.', 'Invoice = 1,000 + 180 = 1,180.', 'Answer: <b>CGST ₹90 + SGST ₹90; invoice ₹1,180</b>'], {nl:['1000*Rational(9,100)', '1000*Rational(118,100)'], v:[90, 1180]}, S2({mnCP:1000, mnU:0, mnD:0, mnG:18, mnS:'intra'})),
  XI('18% GST to another state', 'Core', 'The same ₹1,000 item is sold to a buyer in another state. What is the tax?', ['Inter-state supply: one tax, IGST, at the full rate.', 'IGST = 18% of 1,000 = 180.', 'The invoice total is still 1,180.', 'Answer: <b>IGST ₹180; invoice ₹1,180</b>'], {nl:['1000*Rational(18,100)', '1000*Rational(118,100)'], v:[180, 1180]}, S2({mnCP:1000, mnU:0, mnD:0, mnG:18, mnS:'inter'})),
  XI('₹1,180 paid including 18% GST', 'Core', 'A customer paid ₹1,180 including 18% GST. Find the price and the GST.', ['Paid = 1.18 × price.', 'Price = 1,180 ÷ 1.18 = 1,000.', 'GST = 1,180 − 1,000 = 180 (= 18/118 of the bill).', 'Answer: <b>price ₹1,000, GST ₹180</b>'], {nl:['1180/Rational(118,100)', '1180-1180/Rational(118,100)'], v:[1000, 180]}, S2({incP:1180, incR:18})),
  XI('₹2,100 paid including 5% GST', 'Core', 'A bill of ₹2,100 includes 5% GST. Split it.', ['Price = 2,100 ÷ 1.05 = 2,000.', 'GST = 100.', 'Check: 5% of 2,000 = 100 ✓', 'Answer: <b>price ₹2,000, GST ₹100</b>'], {nl:['2100/Rational(105,100)', '2100-2100/Rational(105,100)'], v:[2000, 100]}, S2({incP:2100, incR:5})),
  XI('Mark up 40%, discount 25%', 'Exam', 'A dealer marks goods 40% above cost and allows a 25% discount. Find the profit or loss %.', ['Factor: 1.4 × 0.75 = 1.05.', 'SP is 105% of cost.', 'Profit 5%.', 'Answer: <b>5% profit</b>'], {n:'Rational(14,10)*Rational(75,100)-1', v:0.05}, S2({mnCP:1000, mnU:40, mnD:25, mnG:0, mnS:'intra'})),
  XI('CP of 12 = SP of 10', 'Exam', 'The cost price of 12 items equals the selling price of 10. Find the profit %.', ['Let one item cost ₹1: 12 cost ₹12, and 10 sell for ₹12.', 'On 10 items: cost 10, sale 12, profit 2.', '2/10 = 20%.', 'Answer: <b>20%</b>'], {n:'Rational(12-10,10)', v:0.2}),
  XI('Discount for a 10% profit', 'Exam', 'Goods are marked 25% above cost. What discount still gives a 10% profit?', ['MP = 1.25 C; SP must be 1.10 C.', 'Discount = (1.25 − 1.10)/1.25 = 0.15/1.25.', '= 0.12 = 12%.', 'Answer: <b>12%</b>'], {n:'1-Rational(110,125)', v:0.12}),
  XI('Luxury car at 40% GST', 'Commerce', 'A luxury car is priced at ₹10,00,000 before GST of 40%. Find the tax and the invoice total.', ['40% of 10,00,000 = 4,00,000.', 'Invoice = 10,00,000 + 4,00,000.', '= 14,00,000.', 'Answer: <b>GST ₹4,00,000; invoice ₹14,00,000</b>'], {nl:['1000000*Rational(40,100)', '1000000*Rational(140,100)'], v:[400000, 1400000]}, Object.assign(S2({mnCP:1000000, mnU:0, mnD:0, mnG:40, mnS:'intra'}), {biz:'Since 22 September 2025 luxury and sin goods carry 40% GST; most goods are at 5% or 18%.'})),
  XI('Restaurant bill with 5% GST', 'Commerce', 'A restaurant bill of ₹1,050 includes 5% GST. How much is the food and how much the tax?', ['Food = 1,050 ÷ 1.05 = 1,000.', 'GST = 50.', 'Taking 5% of 1,050 (52.50) would be wrong.', 'Answer: <b>food ₹1,000, GST ₹50</b>'], {nl:['1050/Rational(105,100)', '1050-1050/Rational(105,100)'], v:[1000, 50]}, Object.assign(S2({incP:1050, incR:5}), {biz:'Restaurants charge 5% GST. Splitting a GST-inclusive bill is a division by 1.05.'})),
  XI('GST a retailer actually pays', 'Commerce', 'A retailer buys an item for ₹500 + 18% GST and sells it for ₹700 + 18% GST. How much GST does it pay to the government?', ['Output GST collected: 18% of 700 = 126.', 'Input tax credit: 18% of 500 = 90.', 'Pay 126 − 90 = 36 (= 18% of the value added, 200).', 'Answer: <b>₹36</b>'], {n:'700*Rational(18,100)-500*Rational(18,100)', v:36}, {biz:'GST is a tax on value added: each business pays only on the margin it adds, after input tax credit (Accountancy Ch 8).'}),
  XI('Buy 2, get 1 free', 'Commerce', 'A shop offers "buy 2, get 1 free". What is the effective discount?', ['You pay for 2 and get 3.', 'Discount = 1 free out of 3 = 1/3.', '1/3 = 33⅓%.', 'Answer: <b>33⅓% (33.33%)</b>'], {n:'Rational(1,3)', v:0.333333}, {biz:'Bundled offers hide the real discount. Turning them into a percentage lets customers and managers compare offers.'})];

F2X.rate = [
  XI('120 km apart, 50 and 30 km/h towards each other', 'Core', 'Two cars 120 km apart drive towards each other at 50 km/h and 30 km/h. When do they meet?', ['Towards each other: speeds add, 80 km/h.', 'Time = 120 ÷ 80.', '= 1.5 hours (the playground stops at that moment).', 'Answer: <b>1.5 hours</b>'], {n:'Rational(120,50+30)', v:1.5}, S2({tkM:'opp', tkD:120, tkA:50, tkB:30, tkT:80})),
  XI('A chase: 60 km gap, 50 vs 30 km/h', 'Core', 'A car at 50 km/h chases a truck at 30 km/h that is 60 km ahead. When does it catch up?', ['Same direction: subtract, 20 km/h.', '60 ÷ 20.', '= 3 hours.', 'Answer: <b>3 hours</b>'], {n:'Rational(60,50-30)', v:3}, S2({tkM:'same', tkD:60, tkA:50, tkB:30, tkT:80})),
  XI('Out at 40, back at 60', 'Core', 'A trip goes out at 40 km/h and returns over the same road at 60 km/h. Find the average speed.', ['Not (40 + 60)/2: the slower leg takes longer.', 'Equal distances: 2ab/(a + b) = 2 × 40 × 60/100.', '= 48 km/h.', 'Answer: <b>48 km/h</b>'], {n:'Rational(2*40*60,40+60)', v:48}, S2({avA:40, avB:60})),
  XI('72 km/h in m/s', 'Core', 'Convert 72 km/h into metres per second.', ['× 1,000 m and ÷ 3,600 s: × 5/18.', '72 × 5/18.', '= 20.', 'Answer: <b>20 m/s</b>'], {n:'72*Rational(5,18)', v:20}),
  XI('Train passes a pole', 'Core', 'A 150 m train runs at 54 km/h. How long does it take to pass a pole?', ['54 km/h = 54 × 5/18 = 15 m/s.', 'It must cover its own length, 150 m.', '150 ÷ 15 = 10 s.', 'Answer: <b>10 seconds</b>'], {n:'150/(54*Rational(5,18))', v:10}),
  XI('Train crosses a platform', 'Core', 'A 200 m train at 36 km/h crosses a 300 m platform. How long does it take?', ['Distance = 200 + 300 = 500 m.', '36 km/h = 10 m/s.', '500 ÷ 10 = 50 s.', 'Answer: <b>50 seconds</b>'], {n:'500/(36*Rational(5,18))', v:50}),
  XI('Boat with the stream and against it', 'Core', 'A boat goes at 10 km/h in still water; the stream flows at 2 km/h. How long does a 24 km trip downstream and back take?', ['Downstream 12 km/h: 24/12 = 2 h.', 'Upstream 8 km/h: 24/8 = 3 h.', 'Total 5 h.', 'Answer: <b>5 hours</b>'], {n:'Rational(24,12)+Rational(24,8)', v:5}),
  XI('Late at 4 km/h, early at 5 km/h', 'Exam', 'Walking at 4 km/h I am 10 minutes late; at 5 km/h I am 5 minutes early. How far is it?', ['The two times differ by 15 min = 1/4 h.', 'd/4 − d/5 = 1/4 ⇒ d/20 = 1/4.', 'd = 5 km.', 'Answer: <b>5 km</b>'], {n:'solve(x/4-x/5-Rational(1,4), x)[0]', v:5}),
  XI('Average of 30 and 20 km/h', 'Exam', 'A man cycles to a town at 30 km/h and back at 20 km/h. Find his average speed.', ['2ab/(a + b) = 2 × 30 × 20/50.', '= 1,200/50.', '= 24 km/h.', 'Answer: <b>24 km/h</b>'], {n:'Rational(2*30*20,50)', v:24}, S2({avA:30, avB:20})),
  XI('Trains 180 km apart', 'Exam', 'Two trains 180 km apart run towards each other at 40 and 50 km/h. When and where do they meet?', ['Closing speed 90 km/h; time = 180 ÷ 90 = 2 h.', 'In 2 h the first train covers 40 × 2 = 80 km.', 'They meet 80 km from the first train\'s start.', 'Answer: <b>after 2 hours, 80 km from A</b>'], {nl:['Rational(180,90)', '40*Rational(180,90)'], v:[2, 80]}, S2({tkM:'opp', tkD:180, tkA:40, tkB:50, tkT:80})),
  XI('Delivery van schedule', 'Commerce', 'A van leaves at 9 a.m. for a 240 km trip at 60 km/h and needs 1 hour to unload. When is it free?', ['Driving time 240 ÷ 60 = 4 h.', 'Plus 1 h unloading = 5 h.', '9 a.m. + 5 h = 2 p.m.', 'Answer: <b>5 hours: free at 2 p.m.</b>'], {n:'Rational(240,60)+1', v:5}, {biz:'Logistics firms promise delivery slots from distance ÷ speed plus handling time.'}),
  XI('Courier catches the truck', 'Commerce', 'A truck left the warehouse at 40 km/h. One hour later a courier follows at 60 km/h with a missing parcel. When does it catch up?', ['Head start = 40 km.', 'Closing speed 60 − 40 = 20 km/h.', '40 ÷ 20 = 2 hours after the courier leaves.', 'Answer: <b>2 hours</b>'], {n:'Rational(40,60-40)', v:2}, Object.assign(S2({tkM:'same', tkD:40, tkA:60, tkB:40, tkT:80}), {biz:'Dispatch teams decide whether a chase vehicle can catch a shipment before it reaches the next hub.'})),
  XI('Fuel cost of a trip', 'Commerce', 'A van does 15 km per litre and diesel costs ₹100 a litre. Find the fuel cost of a 450 km trip.', ['Fuel = 450 ÷ 15 = 30 litres.', 'Cost = 30 × 100.', '= ₹3,000.', 'Answer: <b>₹3,000</b>'], {n:'Rational(450,15)*100', v:3000}, {biz:'Transport costing starts from distance, mileage and fuel price.'}),
  XI('Sales rep: 120 km out at 40, back at 60', 'Commerce', 'A sales rep drives 120 km to a client at 40 km/h and back at 60 km/h. Find the total time and the average speed.', ['Out: 120/40 = 3 h; back: 120/60 = 2 h. Total 5 h.', 'Average = total distance ÷ total time = 240 ÷ 5.', '= 48 km/h.', 'Answer: <b>5 hours, 48 km/h</b>'], {nl:['Rational(120,40)+Rational(120,60)', '240/(Rational(120,40)+Rational(120,60))'], v:[5, 48]}, Object.assign(S2({avA:40, avB:60}), {biz:'Travel allowances are budgeted on total time; the average speed comes from total distance ÷ total time.'}))];

F2X.work = [
  XI('A 6 h, B 12 h together', 'Core', 'Pipe A fills a tank in 6 hours, pipe B in 12 hours. How long do both take?', ['Rates: 1/6 and 1/12 of the tank an hour.', '1/6 + 1/12 = 3/12 = 1/4.', 'So 4 hours.', 'Answer: <b>4 hours</b>'], {n:'1/(Rational(1,6)+Rational(1,12))', v:4}, S2({wk0:6, wk1:12, wk2:0})),
  XI('A 10 days, B 15 days', 'Core', 'A can do a job in 10 days and B in 15 days. How long together?', ['1/10 + 1/15 = 3/30 + 2/30 = 5/30 = 1/6.', 'Together: 6 days.', 'Quicker than either alone ✓', 'Answer: <b>6 days</b>'], {n:'1/(Rational(1,10)+Rational(1,15))', v:6}, S2({wk0:10, wk1:15, wk2:0})),
  XI('Pipe 4 h with a 12 h leak', 'Core', 'A pipe fills a tank in 4 hours but a leak empties it in 12 hours. How long to fill it?', ['1/4 − 1/12 = 3/12 − 1/12 = 2/12 = 1/6.', 'Leaks subtract.', '6 hours.', 'Answer: <b>6 hours</b>'], {n:'1/(Rational(1,4)-Rational(1,12))', v:6}, S2({wk0:4, wk1:0, wk2:12})),
  XI('Two inlets and an outlet', 'Core', 'Pipes A and B fill a tank in 10 h and 15 h; an outlet empties it in 30 h. All are open. How long to fill?', ['LCM 30 units: A 3, B 2, outlet −1 unit an hour.', 'Net 4 units an hour.', '30 ÷ 4 = 7.5 h.', 'Answer: <b>7.5 hours</b>'], {n:'1/(Rational(1,10)+Rational(1,15)-Rational(1,30))', v:7.5}, S2({wk0:10, wk1:15, wk2:30})),
  XI('Together 12 days, A alone 20', 'Core', 'A and B together finish a job in 12 days; A alone takes 20 days. How long does B take alone?', ['B\'s rate = 1/12 − 1/20.', '= 5/60 − 3/60 = 2/60 = 1/30.', 'B alone: 30 days.', 'Answer: <b>30 days</b>'], {n:'1/(Rational(1,12)-Rational(1,20))', v:30}),
  XI('A works 5 days, B finishes in 10', 'Core', 'A can do a job in 20 days. A works for 5 days and B finishes the rest in 10 days. How long would B take alone?', ['A does 5/20 = 1/4 of the job.', 'B does the remaining 3/4 in 10 days.', 'B alone = 10 ÷ 3/4 = 40/3 = 13⅓ days.', 'Answer: <b>13⅓ days (13.33)</b>'], {n:'10/(1-Rational(5,20))', v:13.333333}),
  XI('Fill 20 min, 30 min; empty 15 min', 'Exam', 'Pipes A and B fill a tank in 20 and 30 minutes; pipe C empties it in 15 minutes. All three are opened. How long to fill?', ['LCM 60: A 3, B 2, C −4 units a minute.', 'Net 1 unit a minute.', '60 minutes.', 'Answer: <b>60 minutes</b>'], {n:'1/(Rational(1,20)+Rational(1,30)-Rational(1,15))', v:60}, S2({wk0:20, wk1:30, wk2:15})),
  XI('A twice as fast as B', 'Exam', 'A works twice as fast as B. Together they finish a job in 12 days. How long would A take alone?', ['Rates 2r and r: 3r = 1/12 ⇒ r = 1/36.', 'A\'s rate = 2/36 = 1/18.', 'A alone: 18 days.', 'Answer: <b>18 days</b>'], {n:'1/(2*Rational(1,36))', v:18}),
  XI('A leak slows 8 h to 10 h', 'Exam', 'A pipe fills a tank in 8 hours. Because of a leak it takes 10 hours. How long would the leak take to empty a full tank?', ['Leak rate = 1/8 − 1/10.', '= 5/40 − 4/40 = 1/40.', '40 hours.', 'Answer: <b>40 hours</b>'], {n:'1/(Rational(1,8)-Rational(1,10))', v:40}),
  XI('Two printing machines', 'Commerce', 'One machine prints an order in 6 hours, a newer one in 3 hours. How long do both take together?', ['1/6 + 1/3 = 1/6 + 2/6 = 3/6 = 1/2.', '2 hours.', 'Plan delivery slots on the combined rate.', 'Answer: <b>2 hours</b>'], {n:'1/(Rational(1,6)+Rational(1,3))', v:2}, Object.assign(S2({wk0:6, wk1:3, wk2:0}), {biz:'Production planning adds machine rates to quote a finishing time to the customer.'})),
  XI('Pay by share of work', 'Commerce', 'A can finish a contract in 10 days and B in 15 days. Working together they are paid ₹5,000. Share it fairly.', ['Each day A does 1/10 and B 1/15: rates in the ratio 3 : 2.', 'Working the same days, they share in that ratio.', 'A = 3/5 × 5,000 = 3,000; B = 2,000.', 'Answer: <b>A ₹3,000, B ₹2,000</b>'], {nl:['5000*Rational(1,10)/(Rational(1,10)+Rational(1,15))', '5000*Rational(1,15)/(Rational(1,10)+Rational(1,15))'], v:[3000, 2000]}, Object.assign(S2({wk0:10, wk1:15, wk2:0}), {biz:'Contract payments are shared by the work each party actually did, which is the ratio of their rates.'})),
  XI('Factory tank: inlet 5 h, outlet 8 h', 'Commerce', 'A factory\'s water tank fills in 5 hours through the inlet; the outlet to the plant empties it in 8 hours. With both open, how long until it is full?', ['1/5 − 1/8 = 8/40 − 5/40 = 3/40.', '40/3 hours.', '= 13⅓ hours (13 h 20 min).', 'Answer: <b>13⅓ hours (13.33)</b>'], {n:'1/(Rational(1,5)-Rational(1,8))', v:13.333333}, Object.assign(S2({wk0:5, wk1:0, wk2:8}), {biz:'Inventory works like a tank: stock comes in at one rate and goes out at another; the net rate decides when it is full or empty.'})),
  XI('A fourth clerk on the backlog', 'Commerce', '3 clerks clear a backlog of invoices in 8 days. How long would 4 clerks working at the same speed take?', ['The work is 3 × 8 = 24 clerk-days.', '24 ÷ 4.', '= 6 days.', 'Answer: <b>6 days</b>'], {n:'Rational(3*8,4)', v:6}, {biz:'Managers decide whether hiring an extra person meets a deadline from person-days of work.'})];

F2X.avg = [
  XI('Tea at ₹40 and ₹55 to make ₹45', 'Core', 'In what ratio should tea at ₹40/kg be mixed with tea at ₹55/kg to get a mixture worth ₹45/kg?', ['Alligation: cheaper : dearer = (55 − 45) : (45 − 40).', '= 10 : 5.', '= 2 : 1.', 'Answer: <b>2 : 1</b>'], {nl:['Rational(55-45,45-40)', '1'], v:[2, 1]}, S2({agC0:40, agD:55, agM:333})),
  XI('Two classes: 20 at 60, 30 at 70', 'Core', 'A class of 20 averages 60 marks and another of 30 averages 70. Find the combined average.', ['Totals: 20 × 60 = 1,200 and 30 × 70 = 2,100.', '3,300 ÷ 50.', '= 66 (closer to 70, the bigger group).', 'Answer: <b>66</b>'], {n:'Rational(20*60+30*70,50)', v:66}, S2({cgN1:20, cgA1:60, cgN2:30, cgA2:70})),
  XI('Weighted marks 3 : 2 : 5', 'Core', 'Marks of 80, 70 and 90 carry weights 3, 2 and 5. Find the weighted average.', ['Σwx = 240 + 140 + 450 = 830.', 'Σw = 10.', '830 ÷ 10 = 83.', 'Answer: <b>83</b>'], {n:'Rational(80*3+70*2+90*5,10)', v:83}),
  XI('One number removed', 'Core', 'The average of 5 numbers is 20. When one is removed, the average of the other 4 is 18. Which number was removed?', ['Total of 5 = 100; total of 4 = 72.', 'Removed = 100 − 72.', '= 28.', 'Answer: <b>28</b>'], {n:'5*20-4*18', v:28}),
  XI('Rice at ₹30 and ₹45 in 2 : 3', 'Core', 'Rice at ₹30/kg and ₹45/kg is mixed in the ratio 2 : 3. Find the price of the mixture.', ['(2 × 30 + 3 × 45)/5.', '= (60 + 135)/5 = 195/5.', '= 39.', 'Answer: <b>₹39/kg</b>'], {n:'Rational(2*30+3*45,5)', v:39}, S2({agC0:30, agD:45, agM:600})),
  XI('Water and milk at ₹60 to make ₹50', 'Exam', 'In what ratio must water (free) be mixed with milk at ₹60 a litre to get a mixture worth ₹50 a litre?', ['Water : milk = (60 − 50) : (50 − 0).', '= 10 : 50.', '= 1 : 5.', 'Answer: <b>1 : 5</b>'], {nl:['1', 'Rational(50-0,60-50)'], v:[1, 5]}, S2({agC0:0, agD:60, agM:833})),
  XI('Teacher\'s age', 'Exam', 'The average age of 30 students is 15. With the teacher included, the average becomes 16. Find the teacher\'s age.', ['Students\' total = 30 × 15 = 450.', 'With the teacher: 31 × 16 = 496.', 'Teacher = 496 − 450 = 46.', 'Answer: <b>46 years</b>'], {n:'31*16-30*15', v:46}),
  XI('Sections of 25 and 35', 'Exam', 'Section A (25 students) averages 72 and section B (35 students) averages 60. Find the average of both.', ['Totals 1,800 and 2,100.', '3,900 ÷ 60.', '= 65.', 'Answer: <b>65</b>'], {n:'Rational(25*72+35*60,60)', v:65}, S2({cgN1:25, cgA1:72, cgN2:35, cgA2:60})),
  XI('Weighted average cost of stock', 'Commerce', 'A shop buys 100 units at ₹20 and 300 units at ₹24. Find the weighted average cost per unit.', ['Total cost = 2,000 + 7,200 = 9,200.', 'Units = 400.', '9,200 ÷ 400 = 23.', 'Answer: <b>₹23 per unit</b>'], {n:'Rational(100*20+300*24,400)', v:23}, {biz:'Stock is valued at the weighted average cost (Accountancy, inventory valuation), not the simple average ₹22.'}),
  XI('Blended interest rate', 'Commerce', '₹2,00,000 is invested at 8% and ₹3,00,000 at 10%. Find the overall rate.', ['Interest = 16,000 + 30,000 = 46,000.', 'On 5,00,000: 46,000/5,00,000 × 100.', '= 9.2%.', 'Answer: <b>9.2%</b>'], {n:'Rational(200000*8+300000*10,500000)', v:9.2}, {biz:'Portfolio and loan-book returns are weighted averages, weighted by the amount in each part.'}),
  XI('Weighted price index', 'Commerce', 'Food (weight 60) prices rose 5% and other items (weight 40) rose 10%. Find the overall price rise.', ['(60 × 5 + 40 × 10)/100.', '= (300 + 400)/100.', '= 7%.', 'Answer: <b>7%</b>'], {n:'Rational(60*5+40*10,100)', v:7}, {biz:'The consumer price index is a weighted average of price changes: weights show how much of a family\'s budget each item takes.'}),
  XI('Coffee blend at ₹300', 'Commerce', 'Arabica costs ₹400/kg and Robusta ₹250/kg. In what ratio should they be blended to sell at ₹300/kg at cost?', ['Arabica : Robusta = (300 − 250) : (400 − 300).', '= 50 : 100.', '= 1 : 2.', 'Answer: <b>1 : 2</b> (Arabica : Robusta)'], {nl:['1', 'Rational(400-300,300-250)'], v:[1, 2]}, {biz:'Blenders of coffee, tea, grain and fuel use alligation to hit a target cost.'}),
  XI('Sales needed in month 5', 'Commerce', 'Average monthly sales for 4 months are ₹50,000. What must month 5 bring in for a 5-month average of ₹55,000?', ['Needed total = 5 × 55,000 = 2,75,000.', 'Already = 4 × 50,000 = 2,00,000.', 'Month 5 = 75,000.', 'Answer: <b>₹75,000</b>'], {n:'5*55000-4*50000', v:75000}, {biz:'Sales targets are set this way: the average you want × months, minus what is already in.'})];

F2X.growth = [
  XI('SI on ₹10,000 at 10% for 3 years', 'Core', 'Find the simple interest on ₹10,000 at 10% p.a. for 3 years.', ['SI = PRT/100.', '= 10,000 × 10 × 3/100.', '= 3,000.', 'Answer: <b>₹3,000</b>'], {n:'Rational(10000*10*3,100)', v:3000}),
  XI('CI on ₹10,000 at 10% for 3 years', 'Core', 'Find the amount and the compound interest on ₹10,000 at 10% p.a. for 3 years, compounded yearly.', ['A = 10,000 × 1.1³.', '1.1³ = 1.331, so A = 13,310.', 'CI = 13,310 − 10,000 = 3,310 (₹310 more than SI).', 'Answer: <b>amount ₹13,310, CI ₹3,310</b>'], {nl:['10000*Rational(11,10)**3', '10000*Rational(11,10)**3-10000'], v:[13310, 3310]}, S2({grP:10000, grR:10, grN:3, grK:1})),
  XI('Half-yearly for 1 year', 'Core', '₹10,000 at 10% p.a. compounded half-yearly for 1 year. Find the amount.', ['Half-yearly: rate 5% per half, 2 periods.', 'A = 10,000 × 1.05².', '= 11,025.', 'Answer: <b>₹11,025</b>'], {n:'10000*Rational(105,100)**2', v:11025}, S2({grP:10000, grR:10, grN:1, grK:2})),
  XI('Quarterly: ₹20,000 at 8%', 'Core', '₹20,000 at 8% p.a. compounded quarterly for 1 year. Find the amount.', ['Quarterly: 2% per quarter, 4 quarters.', 'A = 20,000 × 1.02⁴ = 20,000 × 1.08243216.', '= 21,648.64.', 'Answer: <b>₹21,648.64</b>'], {n:'20000*Rational(102,100)**4', v:21648.6432}, S2({grP:20000, grR:8, grN:1, grK:4})),
  XI('CI − SI for 2 years', 'Core', 'Find the difference between CI and SI on ₹5,000 at 10% p.a. for 2 years.', ['SI = 1,000.', 'CI = 5,000 × 1.21 − 5,000 = 1,050.', 'Difference = 50 (shortcut: P(r/100)² = 5,000 × 0.01).', 'Answer: <b>₹50</b>'], {n:'5000*Rational(11,10)**2-5000-Rational(5000*10*2,100)', v:50}),
  XI('SI doubles money in 8 years', 'Core', 'At what rate of simple interest does a sum double in 8 years?', ['Interest = P (the sum doubles).', 'P = P × R × 8/100 ⇒ R = 100/8.', '= 12.5%.', 'Answer: <b>12.5% p.a.</b>'], {n:'Rational(100,8)', v:12.5}),
  XI('Principal from an amount', 'Exam', 'A sum becomes ₹8,820 in 2 years at 5% p.a. compound interest. Find the sum.', ['8,820 = P × 1.05² = P × 1.1025.', 'P = 8,820 ÷ 1.1025.', '= 8,000.', 'Answer: <b>₹8,000</b>'], {n:'8820/Rational(105,100)**2', v:8000}),
  XI('Rate from ₹10,000 → ₹12,100', 'Exam', 'At what compound rate does ₹10,000 become ₹12,100 in 2 years?', ['(1 + r)² = 1.21.', '1 + r = 1.1.', 'r = 10%.', 'Answer: <b>10% p.a.</b>'], {n:'sqrt(Rational(12100,10000))-1', v:0.1}),
  XI('Effective rate of 12% monthly', 'Exam', 'Find the effective annual rate of 12% p.a. compounded monthly.', ['1% a month for 12 months: 1.01¹².', '1.01¹² ≈ 1.126825.', 'Effective rate ≈ 12.68%, more than 12%.', 'Answer: <b>≈ 12.68%</b>'], {n:'Rational(101,100)**12-1', v:0.126825}, S2({grP:10000, grR:12, grN:1, grK:12})),
  XI('Fixed deposit, quarterly', 'Commerce', 'A bank FD of ₹1,00,000 earns 7% p.a. compounded quarterly. Find the maturity value after 2 years.', ['1.75% a quarter for 8 quarters.', 'A = 1,00,000 × 1.0175⁸ ≈ 1,00,000 × 1.148882.', '≈ 1,14,888.18.', 'Answer: <b>≈ ₹1,14,888.18</b>'], {n:'100000*Rational(10175,10000)**8', v:114888.18}, Object.assign(S2({grP:100000, grR:7, grN:2, grK:4}), {biz:'Most bank FDs compound quarterly; the maturity value on the receipt is this calculation.'})),
  XI('Loan: SI or CI?', 'Commerce', 'Compare the interest on a ₹50,000 loan at 12% for 3 years: simple vs compounded yearly.', ['SI = 50,000 × 12 × 3/100 = 18,000.', 'CI = 50,000 × 1.12³ − 50,000 = 50,000 × 1.404928 − 50,000 = 20,246.40.', 'Compounding costs the borrower ₹2,246.40 more.', 'Answer: <b>SI ₹18,000; CI ₹20,246.40</b>'], {nl:['Rational(50000*12*3,100)', '50000*Rational(112,100)**3-50000'], v:[18000, 20246.4]}, Object.assign(S2({grP:50000, grR:12, grN:3, grK:1}), {biz:'Read the loan agreement: "compounded" changes the cost of the same headline rate.'})),
  XI('Credit-card balance at 3% a month', 'Commerce', 'An unpaid credit-card balance of ₹20,000 grows at 3% a month. What is owed after 6 months?', ['A = 20,000 × 1.03⁶.', '1.03⁶ ≈ 1.194052.', '≈ 23,881.05: over ₹3,800 in half a year.', 'Answer: <b>≈ ₹23,881.05</b>'], {n:'20000*Rational(103,100)**6', v:23881.0459}, {biz:'3% a month is about 42.6% a year compounded: why unpaid card balances grow so fast.'}),
  XI('Doubling at 9%: Rule of 72', 'Commerce', 'Roughly how long does money take to double at 9% p.a. compound? Check the exact value.', ['Rule of 72: 72 ÷ 9 = 8 years.', 'Exact: n = log 2 ÷ log 1.09 ≈ 8.04 years.', 'The shortcut is very close.', 'Answer: <b>≈ 8.04 years (Rule of 72: 8)</b>'], {n:'log(2)/log(Rational(109,100))', v:8.04323}, Object.assign(S2({grP:10000, grR:9, grN:8, grK:1}), {biz:'Advisers use the Rule of 72 to explain compounding to clients in one line.'}))];

F2X.cagr = [
  XI('₹1,000 → ₹1,464.10 in 4 years', 'Core', 'An investment grows from ₹1,000 to ₹1,464.10 in 4 years. Find the CAGR.', ['Factor = 1.4641 over 4 years.', 'Yearly factor = 1.4641<sup>1/4</sup> = 1.1.', 'CAGR = 10%.', 'Answer: <b>10%</b>'], {n:'Rational(14641,10000)**Rational(1,4)-1', v:0.1}, S2({cgS:1000, cgE:1464.1, cgN:4})),
  XI('100 → 121 in 2 years', 'Core', 'Sales went from 100 to 121 units in 2 years. Find the CAGR.', ['1.21 over 2 years.', '√1.21 = 1.1.', 'CAGR = 10% (not 10.5%, the simple average).', 'Answer: <b>10%</b>'], {n:'sqrt(Rational(121,100))-1', v:0.1}, S2({cgS:100, cgE:121, cgN:2})),
  XI('₹50,000 → ₹80,000 in 5 years', 'Core', 'Find the CAGR when ₹50,000 grows to ₹80,000 in 5 years.', ['Factor 1.6 over 5 years.', '1.6<sup>1/5</sup> ≈ 1.09856.', 'CAGR ≈ 9.86%.', 'Answer: <b>≈ 9.86%</b>'], {n:'Rational(8,5)**Rational(1,5)-1', v:0.098561}, S2({cgS:50000, cgE:80000, cgN:5})),
  XI('Straight-line depreciation', 'Core', 'A machine costs ₹1,00,000, has a scrap value of ₹10,000 and a life of 6 years. Find the yearly straight-line depreciation.', ['Depreciable amount = 1,00,000 − 10,000 = 90,000.', 'Spread equally over 6 years.', '90,000 ÷ 6 = 15,000.', 'Answer: <b>₹15,000 a year</b>'], {n:'Rational(100000-10000,6)', v:15000}, S2({dpC0:100000, dpS:10000, dpN:6, dpR:20})),
  XI('WDV at 20% for 3 years', 'Core', 'The same machine is depreciated at 20% a year on the written-down value. Find its value after 3 years.', ['Each year keeps 80%.', '1,00,000 × 0.8³ = 1,00,000 × 0.512.', '= 51,200.', 'Answer: <b>₹51,200</b>'], {n:'100000*Rational(8,10)**3', v:51200}, S2({dpC0:100000, dpS:10000, dpN:6, dpR:20})),
  XI('WDV rate from two values', 'Core', 'An asset costing ₹2,00,000 is worth ₹1,28,000 after 2 years (WDV). Find the rate.', ['(1 − r)² = 1,28,000/2,00,000 = 0.64.', '1 − r = 0.8.', 'r = 20%.', 'Answer: <b>20%</b>'], {n:'1-sqrt(Rational(128000,200000))', v:0.2}),
  XI('Doubling in 5 years: simple vs CAGR', 'Exam', 'A value doubles from ₹1,000 to ₹2,000 in 5 years. Compare the simple average growth with the CAGR.', ['Simple: 100% ÷ 5 = 20% a year.', 'CAGR: 2<sup>1/5</sup> − 1 ≈ 14.87%.', 'The simple figure overstates the yearly growth.', 'Answer: <b>CAGR ≈ 14.87% (simple average 20%)</b>'], {nl:['Rational(1,5)', '2**Rational(1,5)-1'], v:[0.2, 0.148698]}, S2({cgS:1000, cgE:2000, cgN:5})),
  XI('WDV 10% for 2 years', 'Exam', 'A machine bought for ₹80,000 is depreciated at 10% p.a. on WDV. Find its value after 2 years.', ['80,000 × 0.9 = 72,000.', '72,000 × 0.9 = 64,800.', 'Total depreciation = 15,200.', 'Answer: <b>₹64,800</b>'], {n:'80000*Rational(9,10)**2', v:64800}),
  XI('Company revenue CAGR', 'Commerce', 'A company\'s revenue grew from ₹20 lakh to ₹29.282 lakh in 4 years. Find the CAGR.', ['Factor 29.282/20 = 1.4641.', '1.4641<sup>1/4</sup> = 1.1.', 'CAGR = 10%.', 'Answer: <b>10%</b>'], {n:'Rational(2928200,2000000)**Rational(1,4)-1', v:0.1}, Object.assign(S2({cgS:2000000, cgE:2928200, cgN:4}), {biz:'Annual reports and investor presentations quote revenue CAGR to smooth out good and bad years.'})),
  XI('Mutual fund NAV 10 → 25 in 8 years', 'Commerce', 'A fund\'s NAV rose from ₹10 to ₹25 in 8 years. Find its CAGR.', ['Factor 2.5 over 8 years.', '2.5<sup>1/8</sup> ≈ 1.12135.', 'CAGR ≈ 12.14%.', 'Answer: <b>≈ 12.14%</b>'], {n:'Rational(5,2)**Rational(1,8)-1', v:0.121353}, Object.assign(S2({cgS:10, cgE:25, cgN:8}), {biz:'Fund factsheets must show CAGR for periods over a year, so investors can compare funds fairly.'})),
  XI('Office laptop, SLM', 'Commerce', 'A laptop costs ₹60,000, will be scrapped for ₹6,000 after 3 years. Find the yearly SLM depreciation and its rate on cost.', ['(60,000 − 6,000) ÷ 3 = 18,000 a year.', 'Rate on cost = 18,000/60,000.', '= 30%.', 'Answer: <b>₹18,000 a year, 30% of cost</b>'], {nl:['Rational(60000-6000,3)', 'Rational(60000-6000,3)/60000'], v:[18000, 0.3]}, Object.assign(S2({dpC0:60000, dpS:6000, dpN:3, dpR:20}), {biz:'Straight-line depreciation charges the same amount every year: simple and common for office equipment (Accountancy Ch 15).'})),
  XI('Car at 15% WDV for 3 years', 'Commerce', 'A company car costing ₹8,00,000 is depreciated at 15% WDV. Find its book value after 3 years.', ['× 0.85 each year: 0.85³ = 0.614125.', '8,00,000 × 0.614125.', '= 4,91,300.', 'Answer: <b>₹4,91,300</b>'], {n:'800000*Rational(85,100)**3', v:491300}, Object.assign(S2({dpC0:800000, dpS:0, dpN:3, dpR:15}), {biz:'Vehicles lose value fastest early on; the WDV method charges more depreciation in the first years.'})),
  XI('Sales doubled in 6 years', 'Commerce', 'A shop\'s sales doubled in 6 years. Find the CAGR.', ['Factor 2 over 6 years.', '2<sup>1/6</sup> ≈ 1.12246.', 'CAGR ≈ 12.25%. (Rule of 72: 72 ÷ 6 = 12% ✓)', 'Answer: <b>≈ 12.25%</b>'], {n:'2**Rational(1,6)-1', v:0.122462}, Object.assign(S2({cgS:100, cgE:200, cgN:6}), {biz:'"Doubled in n years" is a CAGR question; the Rule of 72 gives a quick check.'}))];

const F2BIZ = {
  ratio:[['Sharing profit', 'Partners share profit in the agreed ratio, usually capital or capital × time. The unitary step (one part = total ÷ parts) is the same every time.'],
         ['Financial ratios', 'Current ratio 2 : 1, debt–equity 1 : 1: banks and analysts read a firm\'s health from ratios of its balance-sheet figures (Class 12 Accountancy).'],
         ['Mixing and recipes', 'A product mix or recipe is a ratio: scale it to any batch size by finding one part first.']],
  prop:[['Unit cost and unit price', 'Price per item, cost per km, wage per day: find the value of one unit, then multiply. That is the unitary method.'],
        ['Staffing and deadlines', 'Work is measured in person-days or machine-hours. More people, fewer days: inverse proportion.'],
        ['Exchange rates', 'Importers and travellers convert currencies in direct proportion at the quoted rate.']],
  pct:[['Taxes and deductions', 'GST, TDS and commission are percentages of a base amount. Always ask: a percentage of <b>what</b>?'],
       ['Market share and margins', 'Share = your sales ÷ market sales × 100; margin = profit ÷ sales × 100. Comparing percentages removes the effect of size.'],
       ['Affordability rules', 'Banks cap EMIs at about 35–50% of income; budgets set each expense as a percentage of revenue.']],
  pchg:[['Growth reports', 'Year-on-year growth = change ÷ last year. Always divide by the <b>original</b>.'],
        ['Ups and downs do not cancel', '−20% then +20% leaves you 4% down. Investors and sales managers must multiply the factors, not add the percentages.'],
        ['Inflation', 'The inflation rate is the percentage change in a price index; it decides wage revisions and interest rates.']],
  money:[['Pricing chain', 'Cost → mark-up → marked price → discount → selling price → GST → invoice. Each step is a multiplier.'],
         ['GST in practice', 'Within the state, GST splits into CGST + SGST; across states it is IGST. Since 22 September 2025 the main rates are 5% and 18%, with 40% on luxury and sin goods.'],
         ['Input tax credit', 'A business pays GST only on its value added: output tax minus the GST it paid on purchases.']],
  rate:[['Delivery promises', 'Delivery time = distance ÷ speed + handling time. E-commerce delivery slots are built on it.'],
        ['Average speed', 'For equal distances the average speed is 2ab/(a + b), not the simple average. Fleet and travel budgets use total distance ÷ total time.'],
        ['Fuel and trip costing', 'Fuel needed = distance ÷ mileage; cost = fuel × price. The basis of freight charges.']],
  work:[['Capacity planning', 'Machine and worker rates add. A factory quotes a lead time from its combined rate.'],
        ['Paying for work done', 'When people work together for the same time, they are paid in the ratio of their rates.'],
        ['Stock in and stock out', 'Inventory behaves like a tank with an inlet and an outlet: the net rate decides when stock runs out.']],
  avg:[['Weighted average cost', 'Inventory valued at weighted average cost: total cost ÷ total units, not the average of the prices.'],
       ['Portfolio returns', 'The overall return is a weighted average of each part\'s return, weighted by the money in it.'],
       ['Blending to a target price', 'Alligation gives the mixing ratio for coffee, tea, fuel or grain at a target cost.']],
  growth:[['Deposits and loans', 'FDs compound quarterly; loans and credit cards compound monthly. The same headline rate costs more the more often it compounds.'],
          ['Effective rate', '12% compounded monthly is 12.68% a year. Comparing offers fairly means comparing effective rates.'],
          ['Rule of 72', 'Doubling time ≈ 72 ÷ rate: a quick way to explain compounding to a client.']],
  cagr:[['Comparing investments', 'CAGR turns any start and end value into a single yearly rate, so funds, shares and businesses can be compared.'],
        ['Depreciation methods', 'Straight-line charges the same each year; WDV charges a fixed percentage of the falling value (Accountancy Ch 15).'],
        ['Planning targets', 'A target CAGR tells management what each year must deliver to reach a five-year goal.']]};

const f2Gen = k => () => { const g = pick(FND.drills[k].gens)(), t = g.q.replace(/<[a-zA-Z\/][^>]*>/g, ''); return {t:t.length > 64 ? t.slice(0, 62) + '…' : t, tag:'New', q:g.q, steps:g.steps || []}; };
function f2Load(it){
  if (it.set) Object.entries(it.set).forEach(([id, v]) => { const e = document.getElementById(id); if (!e) return; if (e.type === 'checkbox') e.checked = !!v; else e.value = v; e.dispatchEvent(new Event('input')); });
}
['ratio', 'prop', 'pct', 'pchg', 'money', 'rate', 'work', 'avg', 'growth', 'cagr'].forEach(k => {
  const r0 = RF[k];
  RF[k] = () => {
    let h = r0(); const i = h.indexOf('</section>');
    h = h.slice(0, i) + `<h3 style="margin-top:16px">Worked examples: pick one and it loads into the playground above</h3>${xbox('f2' + k, {items:F2X[k], gen:f2Gen(k), load:f2Load, label:'Examples', preGen:3})}` + h.slice(i);
    const p = h.indexOf('<section class="panel"><h3>Practise</h3>');
    return h.slice(0, p) + `<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${F2BIZ[k].map(([t, x]) => bizCard(t, x)).join('')}</div></section>` + h.slice(p);
  };
});
/* ==== end F2 UPGRADE ==== */

setupFoundation({id:'fnd02', ready:READY, groups:[
  ['Begin', [['start', 'Start here']]],
  ['Ratios', [['ratio', 'Ratios'], ['prop', 'Proportion & the unitary method']]],
  ['Percentages', [['pct', 'Percentages'], ['pchg', 'Percentage change'], ['money', 'Profit, discount & GST']]],
  ['Rates', [['rate', 'Speed, distance & time'], ['work', 'Work & pipes'], ['avg', 'Weighted average & alligation']]],
  ['Growth', [['growth', 'Simple & compound interest'], ['cagr', 'CAGR & depreciation']]],
  ['Bridge', [['bridge', 'Where the tools are used']]],
  ['Practice', [['ex', 'Exam questions'], ['quiz', 'Quiz'], ['sheet', 'Formula sheet & traps']]]]});
