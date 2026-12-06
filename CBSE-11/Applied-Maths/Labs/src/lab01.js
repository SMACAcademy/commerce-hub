/* ================= Chapter 1 · Numbers and Quantification ================= */
const L10 = Math.log10;
const toBin = n => n.toString(2);
const chkBin = t => v => { const s = String(v).replace(/[\s()₂]/g, '').replace(/^0+(?=.)/, ''); if (!s) return 'blank'; return s === t || s === t + '2' ? 'ok' : 'no'; };
const supS = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(c)] || c).join('');
const barS = (c, m) => (c < 0 ? `<span style="text-decoration:overline">${-c}</span>` : `${c}`) + (m === '' ? '' : `.${m}`);
function charMant(N){ const p = Math.floor(L10(N) + 1e-12), mant = L10(N) - p; return {p, mant, m4:Math.round(mant * 1e4)}; }

/* ---------- Bhartiya systems ---------- */
const ARY_C = {'ḷ':0, k:1, kh:2, g:3, gh:4, 'ṅ':5, c:6, ch:7, j:8, jh:9, 'ñ':10, 'ṭ':11, 'ṭh':12, 'ḍ':13, 'ḍh':14, 'ṇ':15, t:16, th:17, d:18, dh:19, n:20, p:21, ph:22, b:23, bh:24, m:25, y:30, r:40, l:50, v:60, 'ś':70, 'ṣ':80, s:90, h:100};
const ARY_V = {a:1, 'ā':1, i:100, 'ī':100, u:1e4, 'ū':1e4, 'ṛ':1e6, 'ḷ':1e8, e:1e10, ai:1e12, o:1e14, au:1e16};
const KTP = {'ḷ':9, k:1, kh:2, g:3, gh:4, 'ṅ':5, c:6, ch:7, j:8, jh:9, 'ñ':0, 'ṭ':1, 'ṭh':2, 'ḍ':3, 'ḍh':4, 'ṇ':5, t:6, th:7, d:8, dh:9, n:0, p:1, ph:2, b:3, bh:4, m:5, y:1, r:2, l:3, v:4, 'ś':5, 'ṣ':6, s:7, h:8};
const TAM_V = {a:1, 'ā':2, i:3, 'ī':4, u:5, 'ū':6, 'ê':7, e:8, 'ē':8, ai:9, o:0, 'ō':0, au:0};
const CONS = Object.keys(ARY_C).sort((a, b) => b.length - a.length), VOWS = ['ai', 'au', 'a', 'ā', 'i', 'ī', 'u', 'ū', 'ṛ', 'ḷ', 'e', 'ē', 'ê', 'o', 'ō'];
function tokens(w){ w = w.toLowerCase().normalize('NFC').replace(/[\s\-·]/g, ''); const out = []; let i = 0;
  while (i < w.length){
    if (w[i] === 'ḷ'){ const prevC = out.length && out[out.length - 1].c, nxt = w.slice(i + 1); const nextV = VOWS.some(x => nxt.startsWith(x)) || nxt.startsWith('ḷ');
      if (!(prevC && !nextV)){ out.push({c:'ḷ'}); i++; continue; } }
    const v = VOWS.find(x => w.startsWith(x, i) && !(x === 'a' && (w.startsWith('ai', i) || w.startsWith('au', i)))); if (v){ out.push({v}); i += v.length; continue; }
    const c = CONS.find(x => w.startsWith(x, i)); if (c){ out.push({c}); i += c.length; continue; } i++; } return out; }
function syllables(w){ const t = tokens(w), syl = []; let cur = []; t.forEach(x => { if (x.c) cur.push(x.c); else { syl.push({cs:cur, v:x.v}); cur = []; } }); if (cur.length) syl.push({cs:cur, v:null}); return syl; }
function aryabhata(w){ const s = syllables(w).filter(x => x.v); const parts = s.map(x => { const cv = x.cs.reduce((a, c) => a + ARY_C[c], 0), vv = ARY_V[x.v]; return {txt:x.cs.join('') + x.v, cv, cs:x.cs, vv, val:cv * vv}; }); return {parts, total:parts.reduce((a, p) => a + p.val, 0)}; }
function katapayadi(w){ const s = syllables(w).filter(x => x.v); const digs = s.map(x => ({txt:x.cs.join('') + x.v, d:x.cs.length ? KTP[x.cs[x.cs.length - 1]] : 0})); return {digs, num:digs.map(d => d.d).reverse().join('')}; }
function tamil(w){ const s = syllables(w).filter(x => x.v); const digs = s.filter(x => TAM_V[x.v] != null).map(x => ({txt:x.cs.join('') + x.v, d:TAM_V[x.v]})); return {digs, num:digs.map(d => d.d).reverse().join('')}; }
const chkExpr = (fn, vars) => v => { const t = String(v).trim(); if (!t) return 'blank'; const pts = [[0.3, 1.7], [2.1, -0.6], [-1.4, 0.9]];
  try { for (const [a, b] of pts){ const e = t.replace(/\s/g, '').replace(/−/g, '-').toLowerCase().replace(new RegExp(`[${vars.join('')}]`, 'g'), m => `(${m === vars[0] ? a : b})`), u = evalExpr(e); if (!isFinite(u) || Math.abs(u - fn(a, b)) > 1e-6) return 'no'; } return 'ok'; } catch (e){ return 'no'; } };
const pow10S = v => v === 1 ? '10⁰' : `10${supS(Math.round(L10(v)))}`;

/* ---------- templates ---------- */
const T1 = {
  custom(o){ return o; },
  d2b({n}){ const rows = []; let q = n; while (q > 1){ rows.push([q, Math.floor(q / 2), q % 2]); q = Math.floor(q / 2); } const b = toBin(n);
    return {given:[`(${n})₁₀`], find:'binary', ph:'e.g. 1101',
      steps:['Divide by 2 repeatedly, writing the remainder each time:', miniT(['÷ 2', 'Quotient', 'Remainder'], rows.map(r => [`${r[0]} ÷ 2`, r[1], r[2]])), `Stop at quotient 1. Read the last quotient, then the remainders from BOTTOM to TOP`, `Check: ${b.split('').map((d, i) => d === '1' ? 2 ** (b.length - 1 - i) : 0).filter(Boolean).join(' + ')} = ${n} ✓`, `Answer: <b>(${b})₂</b>`],
      ans:NaN, check:chkBin(b), ansText:`(${b})₂`}; },
  b2d({b}){ const n = parseInt(b, 2), terms = b.split('').map((d, i) => [d, b.length - 1 - i]);
    return {given:[`(${b})₂`], find:'decimal value',
      steps:['Number the positions 0, 1, 2, … from the RIGHT; each position is a power of 2', terms.map(([d, p]) => `${d}·2${supS(p)}`).join(' + '), `= ${terms.filter(t => t[0] === '1').map(t => 2 ** t[1]).join(' + ')}`, `Answer: <b>${n}</b>`],
      ans:n, ansText:String(n)}; },
  logEq({b, N}){ const x = Math.log(N) / Math.log(b); return {given:[`log${subS(b)} ${fr(N)}`], find:'value', steps:[`Let log${subS(b)} ${fr(N)} = x ⇒ ${fr(b)}ˣ = ${fr(N)} ("${fr(b)} to which power gives ${fr(N)}?")`, `Write both as powers of a common base and compare exponents`, `Answer: <b>${fr(x)}</b>`], ans:x, ansText:fr(x)}; },
  cm({N}){ const {p, m4} = charMant(N), ms = String(m4).padStart(4, '0'), std = (N / 10 ** p).toPrecision(4);
    return {given:[`N = ${N}`], find:'characteristic', ph:'integer',
      steps:[`Standard form: ${N} = ${std} × 10${supS(p)}`, `Characteristic = power of 10 = ${p}${N < 1 ? ` (written ${barS(p, '')}, bar ${-p})` : ''}`, `Shortcut: ${N >= 1 ? `digits before the point − 1 = ${Math.floor(N).toString().length} − 1` : `−(zeros right after the point + 1)`} = ${p}`, `Mantissa (from the table, always positive) = .${ms} ⇒ log ${N} = ${barS(p, ms)}${p < 0 ? ` = ${fmt(L10(N), 4)}` : ''}`, `Answer: <b>${p}</b>`],
      ans:p, ansText:String(p)}; },
  digits({a, n}){ const v = n * L10(a), c = Math.floor(v);
    return {given:[`${a}${supS(n)}`, `log ${a} = ${fmt(L10(a), 4)}`], find:'number of digits', steps:[`log ${a}${supS(n)} = ${n} × ${fmt(L10(a), 4)} = ${fmt(n * +L10(a).toFixed(4), 4)}`, `Characteristic = ${c}`, `Number of digits = characteristic + 1`, `Answer: <b>${c + 1}</b>`], ans:c + 1, ansText:String(c + 1)}; },
  ary({w}){ const r = aryabhata(w);
    return {given:[`Āryabhaṭa word: ${w}`], find:'number', steps:['Split into syllables; add the consonant values, multiply by the vowel value; then ADD the syllable values'].concat(r.parts.map(p => `${p.txt}: (${p.cs.map(c => `${c} ${ARY_C[c]}`).join(' + ')}) × ${pow10S(p.vv)} = ${fmt(p.val, 0)}`)).concat([`Answer: <b>${fmt(r.total, 0)}</b>`]), ans:r.total, ansText:fmt(r.total, 0), tol:1e-9}; },
  ktp({w}){ const r = katapayadi(w);
    return {given:[`Kaṭapayādi word: ${w}`], find:'number', steps:['Each syllable gives the digit of the consonant just before its vowel (a lone vowel = 0)', r.digs.map(d => `${d.txt} → ${d.d}`).join(', '), `Digits ${r.digs.map(d => d.d).join(' ')} read RIGHT to LEFT`, `Answer: <b>${+r.num}</b>`], ans:+r.num, ansText:String(+r.num), tol:1e-9}; },
  tam({w}){ const r = tamil(w);
    return {given:[`Tamil svara word: ${w}`], find:'number', steps:['Only vowels carry value (consonants without a vowel are ignored)', r.digs.map(d => `${d.txt} → ${d.d}`).join(', '), `Read RIGHT to LEFT`, `Answer: <b>${+r.num}</b>`], ans:+r.num, ansText:String(+r.num), tol:1e-9}; },
};
const subS = n => String(n).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'['0123456789'.indexOf(c)] || c).join('');
const miniT = (head, rows) => `<div class="tablewrap" style="margin:4px 0"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

/* ---------- examples ---------- */
const C = o => o;
const EX1 = [
 {id:'b1', topic:'bin', src:'Book', q:'Convert 239 to binary.', tpl:T1.d2b, p:{n:239}},
 {id:'b2', topic:'bin', src:'Book', q:'Convert 963 to binary.', tpl:T1.d2b, p:{n:963}},
 {id:'b3', topic:'bin', src:'Practice Q13', q:'Convert 267 to binary.', tpl:T1.d2b, p:{n:267}},
 {id:'b4', topic:'bin', src:'Practice Q13', q:'Convert 4103 to binary.', tpl:T1.d2b, p:{n:4103}},
 {id:'b5', topic:'bin', src:'Self-check', q:'Convert 100 to binary.', tpl:T1.d2b, p:{n:100}},
 {id:'b6', topic:'bin', src:'Book', q:'Convert (1010101010)₂ to decimal.', tpl:T1.b2d, p:{b:'1010101010'}},
 {id:'b7', topic:'bin', src:'Book', q:'Convert (10011001)₂ to decimal.', tpl:T1.b2d, p:{b:'10011001'}},
 {id:'b8', topic:'bin', src:'Self-check', q:'Convert (111111)₂ to decimal.', tpl:T1.b2d, p:{b:'111111'}},
 {id:'b9', topic:'bin', src:'Book box', q:'23456 = 2⁵ × 733. How many 0s are at the right end of its binary form?', tpl:T1.custom, p:{given:['23456 = 2⁵ × 733 (733 odd)'], find:'trailing zeros', ans:5, ansText:'5', steps:['Each factor 2 shifts the binary digits left by one place, adding a 0 at the end', '733 is odd, so its binary ends in 1', 'Answer: <b>5</b> zeros: 23456 = (101101110100000)₂']}},
 {id:'b10', topic:'bin', src:'A–R', q:'Write 13 in binary.', tpl:T1.d2b, p:{n:13}},
 {id:'i1', topic:'ind', src:'Book Ex 4(a)', q:'Evaluate 4(6^(3/2))^(2/3) + 4^(3/4 × 4) + 2 × (3⁵)^(1/5).', tpl:T1.custom, p:{given:['indices'], find:'value', ans:94, ansText:'94', steps:['(6^(3/2))^(2/3) = 6¹ ⇒ 4 × 6 = 24 [power of a power: multiply]', '4^(3/4 × 4) = 4³ = 64', '(3⁵)^(1/5) = 3 ⇒ 2 × 3 = 6', '24 + 64 + 6', 'Answer: <b>94</b>']}},
 {id:'i2', topic:'ind', src:'Book Ex 4(b)', q:'Evaluate √(1/4) + (0.01)^(−1/2) − 27^(2/3).', tpl:T1.custom, p:{given:['indices'], find:'value', ph:'a/b', ans:1.5, ansText:'3/2', steps:['√(1/4) = 1/2', '(0.01)^(−1/2) = (10⁻²)^(−1/2) = 10', '27^(2/3) = (3³)^(2/3) = 9', '1/2 + 10 − 9', 'Answer: <b>3/2</b>']}},
 {id:'i3', topic:'ind', src:'Book Ex 4(c)', q:'Simplify (5ⁿ⁺² − 6·5ⁿ⁺¹)/(13·5ⁿ − 2·5ⁿ⁺¹).', tpl:T1.custom, p:{given:['powers of 5'], find:'value', ph:'a/b', ans:-5 / 3, ansText:'−5/3', steps:['Take 5ⁿ common: 5ⁿ(25 − 30)/[5ⁿ(13 − 10)]', '= −5/3', 'Answer: <b>−5/3</b>']}},
 {id:'i4', topic:'ind', src:'MCQ', q:'6561^0.14 × 6561^0.11 = ?', tpl:T1.custom, p:{given:['6561 = 3⁸'], find:'value', ans:9, ansText:'9', steps:['Same base, multiply ⇒ add powers: 6561^0.25', '(3⁸)^(1/4) = 3²', 'Answer: <b>9</b>']}},
 {id:'i5', topic:'ind', src:'MCQ (key error)', q:'If (√3)ⁿ = 6561, find n^(3/2).', tpl:T1.custom, p:{given:['(√3)ⁿ = 6561'], find:'n^(3/2)', ans:64, ansText:'64', steps:['3^(n/2) = 3⁸ ⇒ n = 16', '16^(3/2) = (√16)³ = 4³', 'Answer: <b>64</b> (the book key prints 16)']}},
 {id:'i6', topic:'ind', src:'Book', q:'If 3ⁿ⁺⁴ − 3ⁿ⁺² = 8, find n.', tpl:T1.custom, p:{given:['3ⁿ⁺⁴ − 3ⁿ⁺² = 8'], find:'n', ph:'n', ans:-2, ansText:'−2', steps:['3ⁿ(81 − 9) = 8 ⇒ 3ⁿ = 8/72 = 1/9', '1/9 = 3⁻²', 'Answer: <b>n = −2</b>']}},
 {id:'i7', topic:'ind', src:'Practice', q:'36¹²⁰ = (36x)⁴⁰. Find x.', tpl:T1.custom, p:{given:['36¹²⁰ = (36x)⁴⁰'], find:'x', ph:'x', ans:1296, ansText:'1296', steps:['Take the 40th root: 36³ = 36x', 'x = 36²', 'Answer: <b>1296</b>']}},
 {id:'i8', topic:'ind', src:'Practice', q:'If 5ˣ × 2³ = 36, find 5ˣ⁺¹.', tpl:T1.custom, p:{given:['5ˣ × 8 = 36'], find:'5ˣ⁺¹', ans:22.5, ansText:'22.5', steps:['5ˣ = 36/8 = 4.5', '5ˣ⁺¹ = 5 × 5ˣ', 'Answer: <b>22.5</b>']}},
 {id:'i9', topic:'ind', src:'Practice', q:'Simplify [(3⁻² − 5⁻²)¹⁷ ÷ (3⁻² − 5⁻²)¹⁸]^(1/2).', tpl:T1.custom, p:{given:['same bracket as base'], find:'value', ph:'a/b', ans:3.75, ansText:'15/4', steps:['Divide ⇒ subtract powers: (3⁻² − 5⁻²)⁻¹', '1/9 − 1/25 = 16/225 ⇒ its reciprocal is 225/16', '(225/16)^(1/2)', 'Answer: <b>15/4</b>']}},
 {id:'i10', topic:'ind', src:'Practice', q:'Simplify (1024)^(n/5) × 4^(2n+1) ÷ (16ⁿ × 4ⁿ⁻¹).', tpl:T1.custom, p:{given:['all powers of 2'], find:'value', ans:16, ansText:'16', steps:['1024^(n/5) = 2²ⁿ; 4^(2n+1) = 2⁴ⁿ⁺²; 16ⁿ = 2⁴ⁿ; 4ⁿ⁻¹ = 2²ⁿ⁻²', 'Powers: 2n + 4n + 2 − 4n − (2n − 2) = 4', 'Answer: <b>2⁴ = 16</b>']}},
 {id:'i11', topic:'ind', src:'Practice', q:'(a/b)^(x−2) = (b/a)^(x−7). Find x.', tpl:T1.custom, p:{given:['(a/b)^(x−2) = (b/a)^(x−7)'], find:'x', ph:'x', ans:4.5, ansText:'4.5', steps:['(b/a)^(x−7) = (a/b)^(7−x)', 'Same base ⇒ x − 2 = 7 − x', 'Answer: <b>x = 4.5</b>']}},
 {id:'i12', topic:'ind', src:'Practice', q:'Evaluate (0.04)^(−2.5).', tpl:T1.custom, p:{given:['0.04 = 1/25 = 5⁻²'], find:'value', ans:3125, ansText:'3125', steps:['(5⁻²)^(−2.5) = 5⁵', 'Answer: <b>3125</b>']}},
 {id:'i13', topic:'ind', src:'Self-check', q:'Evaluate 81^(−3/4).', tpl:T1.custom, p:{given:['81 = 3⁴'], find:'value', ph:'a/b', ans:1 / 27, ansText:'1/27', steps:['81^(3/4) = (⁴√81)³ = 3³ = 27', 'Negative index ⇒ reciprocal', 'Answer: <b>1/27</b>']}},
 {id:'i14', topic:'ind', src:'MCQ Q6', q:'6561^(1/2) + 6561^(1/4) + 6561^(1/8) = ?', tpl:T1.custom, p:{given:['6561 = 3⁸'], find:'value', ans:93, ansText:'93', steps:['3⁴ + 3² + 3¹', '81 + 9 + 3', 'Answer: <b>93</b>']}},
 {id:'l1', topic:'log', src:'Book', q:'Find log√2 8.', tpl:T1.custom, p:{given:['base √2 = 2^(1/2)', '8 = 2³'], find:'value', ans:6, ansText:'6', steps:['(√2)ˣ = 8 ⇒ 2^(x/2) = 2³', 'x/2 = 3', 'Answer: <b>6</b>']}},
 {id:'l2', topic:'log', src:'Book Ex 5', q:'Find log₈₁ 27.', tpl:T1.logEq, p:{b:81, N:27}},
 {id:'l3', topic:'log', src:'Book Ex 6', q:'Find log₂₇ 9.', tpl:T1.logEq, p:{b:27, N:9}},
 {id:'l4', topic:'log', src:'Book', q:'Solve log₀.₂(x + 1) = −2.', tpl:T1.custom, p:{given:['log₀.₂(x + 1) = −2'], find:'x', ph:'x', ans:24, ansText:'24', steps:['Exponential form: x + 1 = 0.2⁻²', '0.2 = 1/5 ⇒ (1/5)⁻² = 25', 'Answer: <b>x = 24</b>']}},
 {id:'l5', topic:'log', src:'Book', q:'Solve log₂(x² − 1) = 3 (enter the positive root).', tpl:T1.custom, p:{given:['log₂(x² − 1) = 3'], find:'x', ph:'x', ans:3, ansText:'±3', steps:['x² − 1 = 2³ = 8', 'x² = 9 ⇒ x = ±3', 'Both keep x² − 1 = 8 > 0 ✓', 'Answer: <b>x = ±3</b>']}},
 {id:'l6', topic:'log', src:'Book', q:'Solve log₂x + log₄x + log₁₆x = 21/4.', tpl:T1.custom, p:{given:['change of base'], find:'x', ph:'x', ans:8, ansText:'8', steps:['log₄x = ½ log₂x; log₁₆x = ¼ log₂x', '(1 + ½ + ¼) log₂x = (7/4) log₂x = 21/4', 'log₂x = 3', 'Answer: <b>x = 8</b>']}},
 {id:'l7', topic:'log', src:'Book (key error)', q:'If 100^0.20 = x, 10^0.60 = y and x^z = y², find z.', tpl:T1.custom, p:{given:['x = 100^0.2', 'y = 10^0.6'], find:'z', ph:'z', ans:3, ansText:'3', steps:['x = 10^0.40', 'x^z = 10^(0.4z) and y² = 10^1.2', '0.4z = 1.2', 'Answer: <b>z = 3</b> (the book key prints 4)']}},
 {id:'l8', topic:'log', src:'Book', q:'Simplify (3/2) log 4 + (1/3) log 27 + 2 log 5 − log 6 − 2.', tpl:T1.custom, p:{given:['common logs'], find:'value', ans:0, ansText:'0', steps:['(3/2) log 4 = log 8 [n log a = log aⁿ]; (1/3) log 27 = log 3; 2 log 5 = log 25', 'log(8 × 3 × 25 / 6) = log 100 = 2', '2 − 2', 'Answer: <b>0</b>']}},
 {id:'l9', topic:'log', src:'Book', q:'Write log(75/16) − 2 log(5/9) + log(32/243) as log N. Find N.', tpl:T1.custom, p:{given:['laws of logs'], find:'N', ans:2, ansText:'2', steps:['−2 log(5/9) = log(81/25)', 'N = (75/16) × (81/25) × (32/243)', '= 2', 'Answer: <b>log 2</b>, N = 2']}},
 {id:'l10', topic:'log', src:'Book', q:'If log x = m + n and log y = m − n, express log(10x/y²) in terms of m and n.', tpl:T1.custom, p:{given:['log x = m + n', 'log y = m − n'], find:'expression in m, n', ph:'e.g. 1 − m + 3n', ans:NaN, check:chkExpr((m, n) => 1 - m + 3 * n, ['m', 'n']), ansText:'1 − m + 3n', steps:['log(10x/y²) = log 10 + log x − 2 log y', '= 1 + (m + n) − 2(m − n)', 'Answer: <b>1 − m + 3n</b>']}},
 {id:'l11', topic:'log', src:'Self-check', q:'log 2 = 0.3010. Find log 500 (= 2 log 2 + 3 log 5, with log 5 = 1 − log 2).', tpl:T1.custom, p:{given:['log 2 = 0.3010'], find:'log 500', ans:2.699, ansText:'2.6990', tol:0.0005, steps:['log 5 = log(10/2) = 1 − 0.3010 = 0.6990', 'log 500 = 2(0.3010) + 3(0.6990) = 0.6020 + 2.0970', 'Answer: <b>2.6990</b>']}},
 {id:'t1', topic:'tab', src:'Book', q:'Find the characteristic of log 0.00035.', tpl:T1.cm, p:{N:0.00035}},
 {id:'t2', topic:'tab', src:'Book', q:'Find the characteristic of log 384.76.', tpl:T1.cm, p:{N:384.76}},
 {id:'t3', topic:'tab', src:'Book', q:'How many digits does 2³² have? (log 2 = 0.3010)', tpl:T1.digits, p:{a:2, n:32}},
 {id:'t4', topic:'tab', src:'Self-check', q:'How many digits does 3²⁰ have? (log 3 = 0.4771)', tpl:T1.digits, p:{a:3, n:20}},
 {id:'t5', topic:'tab', src:'Book Ex 8', q:'log N = −1.2572. Write it with a positive mantissa: enter the mantissa.', tpl:T1.custom, p:{given:['log N = −1.2572'], find:'mantissa (bar form)', ans:0.7428, ansText:'0.7428 (bar form <span style="text-decoration:overline">2</span>.7428)', tol:0.0002, steps:['Add and subtract 1: −1.2572 = (−1 − 1) + (1 − 0.2572)', '= −2 + 0.7428', 'Answer: <b><span style="text-decoration:overline">2</span>.7428</b>: characteristic −2, mantissa .7428']}},
 {id:'t6', topic:'tab', src:'Book', q:'Find log 1297 using the table (row 12, col 9 → 1106; mean difference 7 → 24).', tpl:T1.custom, p:{given:['row 12, col 9 → 1106', 'MD 7 → 24'], find:'log 1297', ans:3.113, ansText:'3.1130', tol:0.0003, steps:['Characteristic: 1297 = 1.297 × 10³ ⇒ 3', 'Mantissa = .1106 + .0024 = .1130', 'Answer: <b>3.1130</b>']}},
 {id:'t7', topic:'tab', src:'Book Ex 10', q:'Find log 0.056 as an ordinary (negative) decimal.', tpl:T1.custom, p:{given:['0.056 = 5.6 × 10⁻²', 'table: 56 → 7482'], find:'log 0.056', ans:-1.2518, ansText:'−1.2518 (= <span style="text-decoration:overline">2</span>.7482)', tol:0.0003, steps:['Characteristic −2, mantissa .7482 ⇒ <span style="text-decoration:overline">2</span>.7482', '= −2 + 0.7482', 'Answer: <b>−1.2518</b>']}},
 {id:'t8', topic:'tab', src:'Book Ex 13', q:'If log x = −2.0258, find x.', tpl:T1.custom, p:{given:['log x = −2.0258'], find:'x', ans:0.009423, ansText:'0.009423', tol:0.0015, steps:['Make the mantissa positive: −2.0258 = −3 + 0.9742 = <span style="text-decoration:overline">3</span>.9742', 'Antilog table: row .97, col 4 → 9419; MD 2 → 4 ⇒ 9423', 'Characteristic <span style="text-decoration:overline">3</span> ⇒ (3 − 1) = 2 zeros after the point', 'Answer: <b>0.009423</b>']}},
 {id:'t9', topic:'tab', src:'Book Ex 12', q:'Find antilog 2.3010.', tpl:T1.custom, p:{given:['char 2, mantissa .3010'], find:'antilog', ans:200, ansText:'200.0', steps:['Antilog table: .30, col 1 → 2000', 'Characteristic 2 ⇒ point after 2 + 1 = 3 digits', 'Answer: <b>200.0</b>']}},
 {id:'t10', topic:'tab', src:'Book Ex 14', q:'Find √320 using logs (log 320 = 2.5051).', tpl:T1.custom, p:{given:['log 320 = 2.5051'], find:'√320', ans:17.88, ansText:'17.88', tol:0.002, steps:['log x = ½ log 320 = ½(2.5051) = 1.2525', 'antilog 1.2525: table → 1788; characteristic 1 ⇒ 2 digits before the point', 'Answer: <b>17.88</b>']}},
 {id:'a1', topic:'app', src:'Book', q:'An earthquake\'s wave amplitude is 2020 times the reference. Find its Richter magnitude (2 d.p.).', tpl:T1.custom, p:{given:['A = 2020 A₀', 'R = log₁₀(A/A₀)'], find:'R', ans:L10(2020), ansText:'3.31', tol:0.003, steps:['R = log₁₀ 2020', 'Characteristic 3, mantissa of 2020 = .3054', 'Answer: <b>3.31</b>']}},
 {id:'a2', topic:'app', src:'Book (corrected)', q:'Bacteria double every 20 hours: b = 200 · 2^(t/20). When will there be 500 cells? (hours, 1 d.p.)', tpl:T1.custom, p:{given:['b = 200·2^(t/20)', 'b = 500'], find:'t', ans:20 * L10(2.5) / L10(2), ansText:'≈ 26.4 h', tol:0.005, steps:['2^(t/20) = 2.5', 'Take logs: (t/20) log 2 = log 2.5', 't = 20 × 0.3979/0.3010', 'Answer: <b>≈ 26.4 hours</b> (the book\'s own working is inconsistent)']}},
 {id:'a3', topic:'app', src:'Case study', q:'P = 4.7(1.02)ᵗ billion, t years after 2010. Find the population in 2029 (billion).', tpl:T1.custom, p:{given:['t = 19', 'log 4.7 = 0.6721, log 1.02 = 0.0086'], find:'P', ans:4.7 * 1.02 ** 19, ansText:'≈ 6.85 billion', tol:0.004, steps:['log P = log 4.7 + 19 log 1.02 = 0.6721 + 0.1634 = 0.8355', 'P = antilog 0.8355', 'Answer: <b>≈ 6.85 billion</b>']}},
 {id:'a4', topic:'app', src:'Case study', q:'Same model: in which year will the population be double that of 2020?', tpl:T1.custom, p:{given:['4.7(1.02)ᵗ = 2 × 4.7(1.02)¹⁰'], find:'year', ans:2055, ansText:'2055', tol:0.0001, steps:['(1.02)^(t − 10) = 2', '(t − 10) log 1.02 = log 2 ⇒ t − 10 = 0.3010/0.0086 ≈ 35', 't = 45 ⇒ 2010 + 45', 'Answer: <b>2055</b>']}},
 {id:'n1', topic:'bh', src:'Book Ex 17(i)', q:'Find the Āryabhaṭa value of vyakti.', tpl:T1.ary, p:{w:'vyakti'}},
 {id:'n2', topic:'bh', src:'Book Ex 17(ii)', q:'Find the Āryabhaṭa value of khyughṛ (solar revolutions in a yuga).', tpl:T1.ary, p:{w:'khyughṛ'}},
 {id:'n3', topic:'bh', src:'Book', q:'Find the Āryabhaṭa value of guṇa.', tpl:T1.ary, p:{w:'guṇa'}},
 {id:'n4', topic:'bh', src:'CYP 1.5', q:'Find the Āryabhaṭa value of kṛṣṇā.', tpl:T1.ary, p:{w:'kṛṣṇā'}},
 {id:'n5', topic:'bh', src:'CYP 1.5', q:'Find the Āryabhaṭa value of mukti.', tpl:T1.ary, p:{w:'mukti'}},
 {id:'n6', topic:'bh', src:'CYP 1.5', q:'Find the Āryabhaṭa value of jyeṣṭha.', tpl:T1.ary, p:{w:'jyeṣṭha'}},
 {id:'n7', topic:'bh', src:'Self-check', q:'Find the Āryabhaṭa value of khi.', tpl:T1.ary, p:{w:'khi'}},
 {id:'n8', topic:'bh', src:'Book', q:'Find the Kaṭapayādi value of gaṇita.', tpl:T1.ktp, p:{w:'gaṇita'}},
 {id:'n9', topic:'bh', src:'Self-check', q:'Find the Kaṭapayādi value of rāma.', tpl:T1.ktp, p:{w:'rāma'}},
 {id:'n10', topic:'bh', src:'Book', q:'Find the Tamil svara value of parahitam.', tpl:T1.tam, p:{w:'parahitam'}},
 {id:'n11', topic:'bh', src:'Book', q:'Find the Tamil svara value of uḷḷamuḍaiyān.', tpl:T1.tam, p:{w:'uḷḷamuḍaiyān'}},
];
const TOPICS1 = {bin:'Binary', ind:'Indices', log:'Logarithms', tab:'Log tables', app:'Applications', bh:'Bhartiya numeration'};

/* ---------- generators ---------- */
const GEN1 = {
  bin(){ return Math.random() < 0.5 ? (() => { const n = rnd(5, 1000); return {q:`Convert ${n} to binary.`, tpl:T1.d2b, p:{n}}; })() : (() => { const b = toBin(rnd(5, 600)); return {q:`Convert (${b})₂ to decimal.`, tpl:T1.b2d, p:{b}}; })(); },
  ind(){ return pick([
    () => { const p = pick([2, 3, 5]), a = rnd(2, 4), m = rnd(1, 4) * pick([1, -1]), n = pick([2, 3, 4]); const base = p ** a, g = (x, y) => y ? g(y, x % y) : Math.abs(x); if (m * a % n || g(m, n) !== 1) return GEN1.ind(); const v = p ** (m * a / n); return {q:`Evaluate ${base}^(${m}/${n}).`, tpl:T1.custom, p:{given:[`${base} = ${p}${supS(a)}`], find:'value', ph:'a/b', ans:v, ansText:fr(v), steps:[`${base}^(${m}/${n}) = (${p}${supS(a)})^(${m}/${n}) = ${p}^(${a} × ${m}/${n}) = ${p}${supS(m * a / n)}`, `[power of a power: multiply the indices]${m < 0 ? '; a negative index means reciprocal' : ''}`, `Answer: <b>${fr(v)}</b>`]}}; },
    () => { const b = pick([2, 3, 5]), k = rnd(1, 3), s = pick([1, 2]), c = b ** (k + s) - b ** k, n = rnd(-3, 3), rhs = c * b ** n; return {q:`If ${b}^(n+${k + s}) − ${b}^(n+${k}) = ${fr(rhs)}, find n.`, tpl:T1.custom, p:{given:['common factor'], find:'n', ph:'n', ans:n, ansText:String(n), steps:[`Take ${b}ⁿ common: ${b}ⁿ(${b ** (k + s)} − ${b ** k}) = ${fr(rhs)}`, `${b}ⁿ = ${fr(rhs)}/${c} = ${fr(b ** n)} = ${b}${supS(n)}`, `Answer: <b>n = ${n}</b>`]}}; }])(); },
  log(){ const b = pick([2, 3, 4, 5, 8, 9, 16, 27, 81, 10]), k = pick([-3, -2, -1, 2, 3, 4, 0.5, 1.5, 0.25, 2 / 3]); const N = b ** k; if (!isFinite(N) || Math.abs(N - Math.round(N * 1e6) / 1e6) > 1e-9) return GEN1.log();
    return {q:`Find log${subS(b)} ${fr(N)}.`, tpl:T1.logEq, p:{b, N}}; },
  tab(){ return Math.random() < 0.6 ? (() => { const N = +(rnd(1001, 9999) * 10 ** rnd(-6, 2) / 1000).toPrecision(4); return {q:`Find the characteristic of log ${N}.`, tpl:T1.cm, p:{N}}; })() : (() => { const a = pick([2, 3, 5, 7]), n = rnd(10, 60); return {q:`How many digits does ${a}${supS(n)} have? (log ${a} = ${L10(a).toFixed(4)})`, tpl:T1.digits, p:{a, n}}; })(); },
  bh(){ const w = pick(['vyakti', 'guṇa', 'khyughṛ', 'mukti', 'kṛṣṇā', 'khi', 'gaṇita', 'rāma', 'parahitam', 'dhana', 'gaja', 'ravi', 'vidyā', 'sūrya', 'bhāratam']), sys = pick(['ary', 'ktp', 'tam']);
    return {q:`Find the ${({ary:'Āryabhaṭa', ktp:'Kaṭapayādi', tam:'Tamil svara'})[sys]} value of ${w}.`, tpl:T1[sys], p:{w}}; },
};
function genEx1(topic){ const g = GEN1[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS1[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR1 = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'6561^0.14 × 6561^0.11 =', opts:['9', '16', '4', '1'], a:0, why:'6561^0.25 = (3⁸)^(1/4) = 9.'},
 {q:'log₅ 0 is:', opts:['not defined', '0', '1', '−∞ = 0'], a:0, why:'Logs are defined only for positive numbers.'},
 {q:'(√3)ⁿ = 6561 ⇒ n^(3/2) =', opts:['64', '16', '64√3', '16√3'], a:0, why:'n = 16; 16^(3/2) = 64. (Book key prints (d).)'},
 {q:'36¹²⁰ = (36x)⁴⁰ ⇒ x =', opts:['1296', '36', '3', '216'], a:0, why:'36³ = 36x ⇒ x = 36².'},
 {q:'Which is NOT correct?', opts:['log(3 + 4) = log(3 × 4)', 'log(2 × 4 × 6) = log 2 + log 4 + log 6', 'log₅ 1 = 0', 'log₅ 5 = 1'], a:0, why:'log 7 ≠ log 12; there is no rule for log of a sum.'},
 {q:'0⁰ is:', opts:['not defined', '1', '0', '∞'], a:0, why:'Indeterminate form.'},
 {q:'a⁻ⁿ equals:', opts:['1/aⁿ', '−aⁿ', 'a/n', '−1/aⁿ'], a:0, why:'A negative index means reciprocal, not a negative number.'},
 {q:'27^(2/3) =', opts:['9', '18', '3', '81'], a:0, why:'(∛27)² = 3².'},
 {q:'(111111)₂ =', opts:['63', '64', '31', '127'], a:0, why:'32 + 16 + 8 + 4 + 2 + 1.'},
 {q:'100 in binary:', opts:['1100100', '1010100', '1100010', '1001100'], a:0, why:'64 + 32 + 4.'},
 {q:'An odd number in binary always ends in:', opts:['1', '0', '11', '01'], a:0, why:'The 2⁰ place is 1.'},
 {q:'2¹⁰ in binary is 1 followed by:', opts:['ten 0s', 'nine 0s', 'eleven 0s', 'ten 1s'], a:0, why:'2ᵏ = 1 followed by k zeros.'},
 {q:'In decimal → binary conversion, the remainders are read:', opts:['bottom to top', 'top to bottom', 'in any order', 'only the last one'], a:0, why:'"Divide, then read up."'},
 {q:'8 bits =', opts:['1 byte', '1 kilobyte', '2 bytes', '1 nibble'], a:0, why:'A bit is a binary digit; 8 bits make a byte.'},
 {q:'log√2 8 =', opts:['6', '3', '4', '8'], a:0, why:'(√2)⁶ = 8.'},
 {q:'log₂ x + log₄ x + log₁₆ x = 21/4 ⇒ x =', opts:['8', '4', '16', '2'], a:0, why:'(7/4) log₂x = 21/4 ⇒ log₂x = 3.'},
 {q:'Characteristic of log 0.00035:', opts:['−4', '−3', '4', '3'], a:0, why:'3.5 × 10⁻⁴.'},
 {q:'Number of digits in 3²⁰ (log 3 = 0.4771):', opts:['10', '9', '20', '11'], a:0, why:'20 × 0.4771 = 9.542 ⇒ characteristic 9 ⇒ 10 digits.'},
 {q:'−3.6 with a positive mantissa is:', opts:['<span style="text-decoration:overline">4</span>.4', '<span style="text-decoration:overline">3</span>.6', '<span style="text-decoration:overline">3</span>.4', '<span style="text-decoration:overline">4</span>.6'], a:0, why:'−3.6 = −4 + 0.4.'},
 {q:'Antilog <span style="text-decoration:overline">2</span>.3010 =', opts:['0.02', '0.2', '200', '0.002'], a:0, why:'Mantissa → 2000; characteristic <span style="text-decoration:overline">2</span> ⇒ one zero after the point.'},
 {q:'The mantissa of a common log is:', opts:['always positive', 'always negative', 'the integer part', 'zero for numbers > 1'], a:0, why:'Only the characteristic can be negative.'},
 {q:'ln N =', opts:['2.303 log₁₀ N', '0.4343 log₁₀ N', 'log₁₀ N / 2.303', 'log₂ N'], a:0, why:'And log₁₀ N = 0.4343 ln N.'},
 {q:'Āryabhaṭa value of "khi":', opts:['200', '2', '20', '102'], a:0, why:'kh = 2, i = 10² ⇒ 200.'},
 {q:'Kaṭapayādi value of "rāma":', opts:['52', '25', '7', '205'], a:0, why:'ra = 2, ma = 5, read right to left ⇒ 52.'},
 {q:'In the Tamil svara system, value is carried by:', opts:['vowels', 'consonants', 'whole words', 'syllable count'], a:0, why:'The opposite of Kaṭapayādi (consonants).'},
 {q:'Mādhava\'s value of π (Bhūta-saṅkhyā) is correct to about:', opts:['11 decimal places', '2 decimal places', '5 decimal places', '20 decimal places'], a:0, why:'2827433388233 / (9 × 10¹¹) = 3.14159265359…'},
 {type:'Assertion–Reason', q:'<b>A:</b> 13 is 1101 in binary. <b>R:</b> Binary is formed by writing a number as a sum of powers of 2.', opts:AR1, a:0, why:'13 = 8 + 4 + 1.'},
 {type:'Assertion–Reason', q:'<b>A:</b> log(x² − 9) = log(x − 3) + log(x + 3) for all real x ≠ ±3. <b>R:</b> log of a product = sum of logs.', opts:AR1, a:3, why:'For x < −3 the right side is undefined.'},
 {type:'Assertion–Reason', q:'<b>A:</b> log x + log y = 0 ⇒ xy = 1. <b>R:</b> log(xy) = log x + log y.', opts:AR1, a:0, why:'log(xy) = 0 ⇒ xy = 10⁰ = 1.'},
 {type:'Assertion–Reason', q:'<b>A:</b> log(log x) is defined only for x > 1. <b>R:</b> The argument of a log must be positive.', opts:AR1, a:0, why:'Need log x > 0.'},
];

/* ---------- trainers ---------- */
const TR1 = {
  law:{opts:['True', 'False'], items:[
   ['log(MN) = log M + log N', 0, 'Product law.'], ['log(M + N) = log M + log N', 1, 'No rule for the log of a sum.'], ['log(M/N) = log M / log N', 1, 'It is log M − log N.'], ['log Mᵖ = p log M', 0, 'Power law.'], ['(log M)ᵖ = p log M', 1, 'The power must be on M, inside the log.'],
   ['log_b b = 1', 0, 'b¹ = b.'], ['log_b 1 = 0', 0, 'b⁰ = 1.'], ['aᵐ + aⁿ = aᵐ⁺ⁿ', 1, 'Only products add indices.'], ['(aᵐ)ⁿ = aᵐⁿ', 0, 'Power of a power.'], ['a⁻ⁿ is negative', 1, 'It is 1/aⁿ.'], ['log_a b · log_b a = 1', 0, 'Reciprocal property.'], ['−3² = 9', 1, '−3² = −9; (−3)² = 9.']]},
  char:{opts:['3', '1', '0', '−1', '−3', '−4'], items:[['1297.3', 0, '1.2973 × 10³.'], ['23.84', 1, '2 digits − 1.'], ['9.857', 2, '1 digit − 1.'], ['0.12973', 3, 'No zero after the point ⇒ −1.'], ['0.0012973', 4, '2 zeros ⇒ −3.'], ['0.00035', 5, '3 zeros ⇒ −4.'], ['5000', 0, '4 digits − 1.'], ['0.5', 3, '−1.']]},
};
let Q1D = 'law', Q1I = 0, Q1S = {right:0, done:0, streak:0}, Q1O = [];

/* ================= renderers ================= */
const RN = LAB.render, AN = LAB.after;
RN.start = () => `
 <section class="panel"><div class="eyebrow">Chapter 1 · Unit I Numbers, Quantification &amp; Numerical Applications</div>
  <h2>Numbers: how we write them, power them and shrink them</h2>
  <p class="big-idea"><b>The big idea:</b> every number system is <b>place value</b>: binary uses powers of 2, decimal powers of 10. <b>Indices</b> say how many times to multiply. A <b>logarithm</b> answers the reverse question, "which power?", turning multiplication into addition, which is why log tables, the Richter scale and pH exist. And India gave the world place value and zero.</p>
  <div class="map">
   <button class="mapcard" data-go="bin"><span class="q">Binary lab</span><span class="t">Flip bits and watch the decimal change; the division ladder step by step.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ind"><span class="q">Laws of indices</span><span class="t">See why aᵐ·aⁿ = aᵐ⁺ⁿ by expanding; fractional and negative powers.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="log"><span class="q">Logarithm lab</span><span class="t">Log ⇄ exponential form, the laws, and the mirror graph of 2ˣ and log₂x.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="tab"><span class="q">Log-table tool</span><span class="t">Characteristic, mantissa, bar form, antilog decimal placement, digit counts.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="bh"><span class="q">Bhartiya numeration</span><span class="t">Decode Āryabhaṭa, Kaṭapayādi and Tamil svara words syllable by syllable.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX1.length} book questions + random practice.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise for full marks</h3>
  <ol class="steps"><li><b>Try first</b>, then <b>Check</b>. Binary answers: just the digits (<code>11101111</code>). Fractions like <code>15/4</code> are fine.</li><li>Indices: convert every number to a prime base (2, 3, 5), apply the laws, compare powers.</li><li>Logs: write the law used in brackets at each step, e.g. [log aⁿ = n log a]. CBSE gives step marks.</li></ol></section>`;

let BITS = '11101111';
RN.bin = () => `
 <section class="panel"><h2>Binary lab</h2>
  <p class="big-idea"><b>Big idea:</b> each place is double the one on its right: 1, 2, 4, 8, 16, … A 1 means "include this power of 2". So binary → decimal is adding the switched-on places, and decimal → binary is repeatedly halving and keeping the remainders.</p>
  <div class="ctrl"><label>Decimal <input type="number" id="bD" value="239" min="0" max="65535" style="width:110px"></label><label>Binary <input class="inp" id="bB" value="11101111" style="width:200px;font-family:var(--f-mono)"></label></div>
  <p class="note">Click any bit to flip it (OFF ↔ ON).</p>
  <div id="bBits"></div><div class="grid2"><div id="bLad"></div><div id="bSum"></div></div></section>
 <section class="panel"><h3>Powers of 2</h3>${table(['n', ...Array.from({length:15}, (_, i) => i)], [['2ⁿ', ...Array.from({length:15}, (_, i) => 2 ** i)]], {firstTxt:true})}
  <p class="tip"><b>Quick checks:</b> odd ⇔ ends in 1; 2ᵏ = 1 followed by k zeros; the number of 0s at the end = the power of 2 that divides the number.</p></section>`;
AN.bin = () => {
  const show = n => { BITS = toBin(n); const L = BITS.length;
    $('#bBits').innerHTML = `<div class="bits">${BITS.split('').map((b, i) => `<button class="bit ${b === '1' ? 'on' : ''}" data-i="${i}"><b>${b}</b><small>2${supS(L - 1 - i)} = ${2 ** (L - 1 - i)}</small></button>`).join('')}</div>`;
    const rows = []; let q = n; while (q > 1){ rows.push([q, Math.floor(q / 2), q % 2]); q = Math.floor(q / 2); }
    $('#bLad').innerHTML = `<div class="lbl">Decimal → binary: divide by 2</div>${n > 1 ? miniT(['÷ 2', 'Quotient', 'Remainder'], rows.map(r => [`${r[0]} ÷ 2`, r[1], `<b>${r[2]}</b>`])) : ''}<p>Read last quotient (1) then remainders bottom → top: <b style="font-family:var(--f-mono)">${BITS}</b></p>`;
    $('#bSum').innerHTML = `<div class="lbl">Binary → decimal: add the place values that are ON</div><p style="font-family:var(--f-mono)">${BITS.split('').map((b, i) => b === '1' ? 2 ** (L - 1 - i) : null).filter(v => v != null).join(' + ') || '0'} = <b>${n}</b></p><p class="note">${n % 2 ? 'Odd ⇒ last bit 1.' : 'Even ⇒ last bit 0.'} ${n ? `It has ${L} bits.` : ''}</p>`;
    $$('.bit').forEach(b => b.onclick = () => { const a = BITS.split(''); a[+b.dataset.i] = a[+b.dataset.i] === '1' ? '0' : '1'; const v = parseInt(a.join(''), 2); $('#bD').value = v; $('#bB').value = a.join(''); showKeep(a.join('')); }); };
  const showKeep = s => { const n = parseInt(s, 2) || 0; show(n); if (s.length > BITS.length) { /* keep */ } };
  $('#bD').oninput = () => { const n = Math.max(0, Math.min(65535, Math.floor(+$('#bD').value || 0))); $('#bB').value = toBin(n); show(n); };
  $('#bB').oninput = () => { const s = $('#bB').value.replace(/[^01]/g, ''); const n = parseInt(s || '0', 2); $('#bD').value = n; show(n); };
  show(239);
};

RN.ind = () => `
 <section class="panel"><h2>Laws of indices: see them by expanding</h2>
  <p class="big-idea"><b>Big idea:</b> aᵐ means m copies of a multiplied. Count the copies and every law follows: × adds the counts, ÷ cancels them, a power of a power multiplies them. That is also why a⁰ = 1 (aᵐ ÷ aᵐ) and a⁻ⁿ = 1/aⁿ.</p>
  <div class="ctrl"><label>a <input type="number" id="ia" value="2" style="width:70px"></label><label>m <input type="number" id="im" value="3" style="width:70px"></label><label>n <input type="number" id="in" value="2" style="width:70px"></label></div>
  <div id="iOut"></div></section>
 <section class="panel"><h3>Fractional and negative powers</h3>
  <div class="ctrl"><label>Base <input type="number" id="fb" value="27" style="width:80px"></label><label>Power p/q: p <input type="number" id="fp" value="2" style="width:60px"></label><label>q <input type="number" id="fq" value="3" style="width:60px"></label></div><div id="fOut"></div>
  <p class="trap"><b>Traps:</b> aᵐ + aⁿ ≠ aᵐ⁺ⁿ; a⁻ⁿ is not negative; −3² = −9 but (−3)² = 9; 0⁰ is not defined.</p></section>`;
AN.ind = () => {
  const run = () => { const a = +$('#ia').value, m = Math.max(0, Math.min(6, +$('#im').value)), n = Math.max(0, Math.min(6, +$('#in').value)), cp = k => Array(k).fill(a).join('·') || '1';
    $('#iOut').innerHTML = table(['Law', 'Expanded', 'Result', 'Value'], [
      ['aᵐ · aⁿ = aᵐ⁺ⁿ', `(${cp(m)}) · (${cp(n)})`, `${a}${supS(m + n)}`, fmt(a ** (m + n), 4)],
      ['aᵐ ÷ aⁿ = aᵐ⁻ⁿ', `${m} copies ÷ ${n} copies`, `${a}${supS(m - n)}`, fr(a ** (m - n))],
      ['(aᵐ)ⁿ = aᵐⁿ', `${n} groups of ${m}`, `${a}${supS(m * n)}`, fmt(a ** (m * n), 4)],
      ['aᵐ ÷ aᵐ = a⁰', 'everything cancels', `${a}⁰`, '1'],
      ['a⁻ⁿ = 1/aⁿ', `a⁰ ÷ aⁿ`, `1/${a}${supS(n)}`, fr(a ** -n)]], {firstTxt:true}); };
  ['#ia', '#im', '#in'].forEach(s => $(s).oninput = run); run();
  const fr2 = () => { const b = +$('#fb').value, p = +$('#fp').value, q = +$('#fq').value || 1, root = Math.pow(b, 1 / q), v = Math.pow(b, p / q);
    $('#fOut').innerHTML = `<ol class="steps"><li>a^(p/q) = (q-th root of a)^p</li><li>${q}-th root of ${b} = ${fmt(root, 4)}</li><li>Raise to the power ${p}: ${fmt(root, 4)}${supS(p)} = <b>${frBoth(v)}</b></li>${p < 0 ? '<li class="final">Negative power ⇒ reciprocal.</li>' : ''}</ol>`; };
  ['#fb', '#fp', '#fq'].forEach(s => $(s).oninput = fr2); fr2();
};

RN.log = () => `
 <section class="panel"><h2>Logarithm lab</h2>
  <p class="big-idea"><b>Big idea:</b> log<sub>b</sub> N = x means bˣ = N. Read it as "b to WHICH power gives N?" The base stays the base. Logs exist only for N &gt; 0, with b &gt; 0 and b ≠ 1.</p>
  <div class="ctrl"><label>Base b <input type="number" id="lb" value="2" step="any" style="width:80px"></label><label>Power x <input type="number" id="lx" value="5" step="any" style="width:80px"></label></div>
  <div id="lOut"></div>
  <div id="lG"></div></section>
 <section class="panel"><h3>Laws of logarithms (each comes from a law of indices)</h3>
  ${table(['Law', 'Formula', 'From'], [['Product', 'log(MN) = log M + log N', 'bᵐ·bⁿ = bᵐ⁺ⁿ'], ['Quotient', 'log(M/N) = log M − log N', 'bᵐ/bⁿ = bᵐ⁻ⁿ'], ['Power', 'log Mᵖ = p log M', '(bᵐ)ᵖ = bᵐᵖ'], ['Change of base', 'logₐ M = log_c M / log_c a', ''], ['Special', 'log_b b = 1, log_b 1 = 0, b^(log_b a) = a', ''], ['Reciprocal', 'logₐ b · log_b a = 1', '']], {txt:true})}
  <div class="actions"><span class="lbl">Train:</span><button class="btn small sel" data-q1="law">True or false?</button><button class="btn small" data-q1="char">Characteristic?</button></div><div id="q1"></div></section>`;
AN.log = () => {
  const run = () => { const b = +$('#lb').value, x = +$('#lx').value, N = Math.pow(b, x), ok = b > 0 && b !== 1;
    $('#lOut').innerHTML = ok ? `<div class="stats-row"><div class="stat acc"><span>Exponential form</span><b>${fr(b)}${supS(fr(x).replace('/', '÷'))} = ${frBoth(N)}</b></div><div class="stat a2"><span>Log form</span><b>log${subS(fr(b))} ${fr(N)} = ${fr(x)}</b></div></div>` : '<p class="trap">The base must be positive and not 1.</p>';
    if (ok){ const W = Math.min(420, $('#main').clientWidth - 44); $('#lG').innerHTML = `<div class="lbl">y = ${fr(b)}ˣ and y = log${subS(fr(b))} x are mirror images in y = x</div>` + mirror(b, W); } };
  const mirror = (b, W) => { const H = W, lo = -4, hi = 6, X = v => 20 + (v - lo) / (hi - lo) * (W - 40), Y = v => H - 20 - (v - lo) / (hi - lo) * (H - 40); let d1 = '', d2 = '';
    for (let i = 0; i <= 200; i++){ const t = lo + (hi - lo) * i / 200, e = Math.pow(b, t), l = Math.log(t) / Math.log(b); if (e <= hi + 2) d1 += `${d1 ? 'L' : 'M'}${X(t).toFixed(1)},${Y(Math.min(e, hi + 2)).toFixed(1)}`; if (t > 0 && l >= lo - 2) d2 += `${d2 ? 'L' : 'M'}${X(t).toFixed(1)},${Y(Math.max(l, lo - 2)).toFixed(1)}`; }
    let g = `<defs><clipPath id="mc"><rect x="20" y="20" width="${W - 40}" height="${H - 40}"/></clipPath></defs><line class="axis" x1="20" x2="${W - 20}" y1="${Y(0)}" y2="${Y(0)}"/><line class="axis" x1="${X(0)}" x2="${X(0)}" y1="20" y2="${H - 20}"/><g clip-path="url(#mc)"><line x1="${X(lo)}" y1="${Y(lo)}" x2="${X(hi)}" y2="${Y(hi)}" style="stroke:var(--muted);stroke-dasharray:4 4"/><path d="${d1}" fill="none" style="stroke:var(--accent);stroke-width:2.4"/><path d="${d2}" fill="none" style="stroke:var(--a1);stroke-width:2.4"/></g>`;
    g += `<circle cx="${X(0)}" cy="${Y(1)}" r="4" style="fill:var(--accent)"/><text x="${X(0) - 50}" y="${Y(1) - 6}" style="fill:var(--accent)">(0, 1)</text><circle cx="${X(1)}" cy="${Y(0)}" r="4" style="fill:var(--a1)"/><text x="${X(1) + 6}" y="${Y(0) + 16}" style="fill:var(--a1)">(1, 0)</text>`;
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:${W}px" role="img" aria-label="exponential and log graphs">${g}</svg><p class="note"><span style="color:var(--accent)">― ${fr(b)}ˣ (through (0, 1))</span> · <span style="color:var(--a1)">― log${subS(fr(b))} x (through (1, 0), only x &gt; 0)</span></p>`; };
  ['#lb', '#lx'].forEach(s => $(s).oninput = run); run();
  $$('[data-q1]').forEach(b => b.onclick = () => { Q1D = b.dataset.q1; $$('[data-q1]').forEach(x => x.classList.toggle('sel', x === b)); q1Start(); }); q1Start();
};
function q1Start(){ Q1O = shuffle(TR1[Q1D].items.map((_, k) => k)); Q1I = 0; Q1S = {right:0, done:0, streak:0}; q1Render(); }
function q1Render(){
  const box = $('#q1'); if (!box) return; const D = TR1[Q1D];
  if (Q1I >= Q1O.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${Q1S.right}/${Q1S.done}.</b></div><div class="actions"><button class="btn primary" id="q1Again">Play again</button></div>`; $('#q1Again').onclick = q1Start; return; }
  const [q] = D.items[Q1O[Q1I]];
  box.innerHTML = `<div class="actions"><span class="badge">${Q1I + 1} / ${D.items.length}</span><span class="badge ok">Correct: ${Q1S.right}</span><span class="badge big">Streak: ${Q1S.streak}</span></div><p style="font-size:19px;font-family:var(--f-mono)">${Q1D === 'char' ? 'Characteristic of log ' : ''}${q}</p><div class="actions">${D.opts.map((o, k) => `<button class="btn q1o" data-k="${k}">${o}</button>`).join('')}</div><div id="q1Why"></div>`;
  $$('.q1o', box).forEach(b => b.onclick = () => { if ($('#q1Why').innerHTML) return; const [, a, why] = D.items[Q1O[Q1I]], k = +b.dataset.k; Q1S.done++;
    if (k === a){ Q1S.right++; Q1S.streak++; b.classList.add('sel'); } else { Q1S.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.q1o[data-k="${a}"]`, box).classList.add('sel'); }
    $('#q1Why').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's ${D.opts[a]}.`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="q1Next">Next</button></div>`;
    $('#q1Next').onclick = () => { Q1I++; q1Render(); }; });
}

RN.tab = () => `
 <section class="panel"><h2>Log-table tool: characteristic &amp; mantissa</h2>
  <p class="big-idea"><b>Big idea:</b> write N = m × 10ᵖ with 1 ≤ m &lt; 10. The <b>characteristic</b> is p (it fixes where the decimal point goes); the <b>mantissa</b> is log m (from the table, always positive; it depends only on the digits). So log 2, log 20 and log 0.002 share the mantissa .3010.</p>
  <div class="ctrl"><label>Number N <input type="number" id="tN" value="1297" step="any" style="width:140px"></label></div><div id="tOut"></div></section>
 <section class="panel"><h2>Negative log → bar form, and antilog</h2>
  <div class="ctrl"><label>log value <input type="number" id="tL" value="-2.0258" step="any" style="width:120px"></label></div><div id="tAnti"></div>
  <p class="trap"><b>Traps:</b> −1.2572 is NOT <span style="text-decoration:overline">1</span>.2572 (that is −0.7428); it is <span style="text-decoration:overline">2</span>.7428. Halving a bar log: make the characteristic even first, ½(<span style="text-decoration:overline">3</span>.4) = ½(<span style="text-decoration:overline">4</span> + 1.4) = <span style="text-decoration:overline">2</span>.7.</p></section>
 <section class="panel"><h2>How many digits?</h2><div class="ctrl"><label>a <input type="number" id="dA" value="2" style="width:70px"></label><label>n <input type="number" id="dN" value="32" style="width:70px"></label></div><div id="dOut"></div></section>`;
AN.tab = () => {
  const t1 = () => { const N = +$('#tN').value; if (!(N > 0)){ $('#tOut').innerHTML = '<p class="trap">Logs need N &gt; 0.</p>'; return; } const {p, m4} = charMant(N), ms = String(m4).padStart(4, '0'), m = N / 10 ** p, s4 = (m.toFixed(3)).replace('.', '');
    $('#tOut').innerHTML = `<ol class="steps"><li>Standard form: ${N} = ${m.toFixed(4)} × 10${supS(p)} ⇒ characteristic <b>${p}</b>${p < 0 ? ` (written ${barS(p, '')})` : ''}</li><li>Shortcut: ${N >= 1 ? `${Math.floor(N).toString().length} digits before the point − 1 = ${p}` : `${-p - 1} zero(s) right after the point ⇒ −(${-p - 1} + 1) = ${p}`}</li><li>Table: use the 4 digits ${s4}: row ${s4.slice(0, 2)}, column ${s4[2]}, mean difference ${s4[3]} ⇒ mantissa <b>.${ms}</b> <span class="note">(exact value; a 4-figure table with mean differences can differ by 1 in the last digit, e.g. the book gets .1130 for 1297)</span></li><li class="final">log ${N} = <b>${barS(p, ms)}</b>${p < 0 ? ` = ${fmt(p + m4 / 1e4, 4)}` : ''}${N >= 1 ? `; the number has ${p + 1} digit(s) before the point` : ''}</li></ol>`; };
  $('#tN').oninput = t1; t1();
  const t2 = () => { const L = +$('#tL').value, c = Math.floor(L), mant = L - c, ms = String(Math.round(mant * 1e4)).padStart(4, '0'), x = Math.pow(10, L), digs = (Math.pow(10, mant)).toFixed(3).replace('.', '');
    $('#tAnti').innerHTML = `<ol class="steps">${L < 0 ? `<li>Make the mantissa positive: ${fmt(L, 4)} = (${fmt(c, 0)}) + ${mant.toFixed(4)} = <b>${barS(c, ms)}</b></li>` : `<li>Characteristic ${c}, mantissa .${ms}</li>`}<li>Antilog table for .${ms} ⇒ digits ${digs}</li><li>${c >= 0 ? `Characteristic ${c} ⇒ put the point after ${c + 1} digit(s)` : `Characteristic ${barS(c, '')} ⇒ write ${-c - 1} zero(s) after the point, then the digits`}</li><li class="final">x = antilog = <b>${x < 1e-3 || x > 1e6 ? x.toPrecision(4) : +x.toPrecision(4)}</b></li></ol>`; };
  $('#tL').oninput = t2; t2();
  const t3 = () => { const a = +$('#dA').value, n = +$('#dN').value, v = n * L10(a), c = Math.floor(v);
    $('#dOut').innerHTML = `<p>log ${a}${supS(n)} = ${n} × ${L10(a).toFixed(4)} = ${v.toFixed(4)} ⇒ characteristic ${c} ⇒ <b>${c + 1} digits</b>${a ** n < 1e15 ? ` (${a}${supS(n)} = ${fmt(a ** n, 0)})` : ''}</p>`; };
  ['#dA', '#dN'].forEach(s => $(s).oninput = t3); t3();
};

RN.bh = () => `
 <section class="panel"><h2>Bhartiya numeration decoder</h2>
  <p class="big-idea"><b>Big idea:</b> ancient Indian astronomers hid numbers in words so they could be memorised in verse. Āryabhaṭa: consonants have values (k = 1 … m = 25, y = 30 … h = 100), vowels are powers of 100, and syllable values are ADDED. Kaṭapayādi (consonants) and Tamil svara (vowels) give one digit per syllable, read RIGHT to LEFT.</p>
  <div class="ctrl"><label>Word (romanised) <input class="inp" id="wW" value="khyughṛ" style="width:200px"></label></div>
  <div class="actions"><span class="lbl">Insert:</span>${['ā', 'ī', 'ū', 'ṛ', 'ḷ', 'ṅ', 'ñ', 'ṭ', 'ḍ', 'ṇ', 'ś', 'ṣ', 'ê'].map(c => `<button class="btn small" data-ins="${c}">${c}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">Book words:</span>${['vyakti', 'khyughṛ', 'guṇa', 'kṛṣṇā', 'mukti', 'jyeṣṭha', 'gaṇita', 'rāma', 'parahitam', 'uḷḷamuḍaiyān'].map(w => `<button class="btn small" data-w="${w}">${w}</button>`).join('')}</div>
  <div class="grid2"><div id="wA"></div><div><div id="wK"></div><div id="wT"></div></div></div></section>
 <section class="panel"><h3>The value tables</h3>
  ${table(['System', 'What carries value', 'How combined', 'Example'], [['Āryabhaṭa', 'consonants (1–100) × vowels (10⁰, 10², 10⁴ …)', 'add syllable values', 'khyughṛ = 43,20,000'], ['Bhūta-saṅkhyā', 'whole words (moon = 1, eyes = 2, Vedas = 4 …)', 'digits right → left', 'Mādhava\'s π'], ['Kaṭapayādi', 'consonants (0–9)', 'digits right → left', 'gaṇita = 653'], ['Tamil svara', 'vowels (0–9)', 'digits right → left', 'parahitam = 1311']], {txt:true})}
  <p class="note">Āryabhaṭa vowels: a = 10⁰, i = 10², u = 10⁴, ṛ = 10⁶, ḷ = 10⁸, e = 10¹⁰, ai = 10¹², o = 10¹⁴, au = 10¹⁶ (the book's table swaps o and ai; questions use a–e). Mādhava's π = 2827433388233 / (9 × 10¹¹) = 3.14159265359…, correct to 11 decimal places.</p></section>`;
AN.bh = () => {
  const run = () => { const w = $('#wW').value; if (!w.trim()) return; const a = aryabhata(w), k = katapayadi(w), t = tamil(w);
    $('#wA').innerHTML = `<div class="calc"><div class="lbl">Āryabhaṭa</div>${miniT(['Syllable', 'Consonants', '× vowel', 'Value'], a.parts.map(p => [p.txt, p.cs.map(c => `${c} ${ARY_C[c]}`).join(' + ') || '—', pow10S(p.vv), fmt(p.val, 0)]))}<p>Sum = <b>${fmt(a.total, 0)}</b></p></div>`;
    $('#wK').innerHTML = `<div class="calc"><div class="lbl">Kaṭapayādi</div><p>${k.digs.map(d => `${d.txt} → <b>${d.d}</b>`).join(' · ')}</p><p>Right to left: <b>${k.num.split('').join('') || '—'}</b></p></div>`;
    $('#wT').innerHTML = `<div class="calc"><div class="lbl">Tamil svara</div><p>${t.digs.map(d => `${d.txt} → <b>${d.d}</b>`).join(' · ')}</p><p>Right to left: <b>${t.num || '—'}</b></p></div><p class="note">Each word normally belongs to one system; all three readings are shown so you can compare the rules.</p>`; };
  $('#wW').oninput = run; $$('[data-w]').forEach(b => b.onclick = () => { $('#wW').value = b.dataset.w; run(); });
  $$('[data-ins]').forEach(b => b.onclick = () => { const i = $('#wW'); i.value += b.dataset.ins; i.focus(); run(); }); run();
};

let EXF1 = 'all';
RN.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX1.length} questions from the CBSE book. Binary answers as digits (e.g. <code>1101</code>); fractions like <code>15/4</code>; expressions like <code>1 − m + 3n</code>.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS1)].map(([k, v]) => `<button class="btn small ${EXF1 === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS1).filter(([k]) => GEN1[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX1.filter(e => EXF1 === 'all' || e.topic === EXF1).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS1[e.topic]}, e)))).join('')}</div>`;
AN.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF1 = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx1(b.dataset.gen), {fresh:true})));
};
RN.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">Every answer comes with its reason. Your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AN.quiz = () => quizStart();
RN.sheet = () => `
 <section class="panel"><h2>Formula sheet</h2>
  ${table(['Topic', 'Key results'], [['Binary', 'base 2, digits 0/1, bit; 8 bits = byte · D→B: ÷2, remainders bottom → top · B→D: Σ xₖ 2ᵏ'], ['Indices', 'a⁰ = 1 · a⁻ⁿ = 1/aⁿ · a^(m/n) = (ⁿ√a)ᵐ · 0⁰ undefined'], ['Laws', 'aᵐaⁿ = aᵐ⁺ⁿ · aᵐ/aⁿ = aᵐ⁻ⁿ · (aᵐ)ⁿ = aᵐⁿ · (ab)ᵐ = aᵐbᵐ · (a/b)ᵐ = aᵐ/bᵐ'], ['Log definition', 'bˣ = N ⇔ log_b N = x (N > 0, b > 0, b ≠ 1)'], ['Log laws', 'log MN = log M + log N · log M/N = log M − log N · log Mᵖ = p log M · logₐ M = log_c M / log_c a'], ['Natural ↔ common', 'ln N = 2.303 log N · log N = 0.4343 ln N'], ['Log tables', 'characteristic = p in m × 10ᵖ · mantissa always + · digits = characteristic + 1'], ['Antilog', 'char n ≥ 0: point after n + 1 digits · char n̄: (n − 1) zeros after the point'], ['Bhartiya', 'Āryabhaṭa: consonant × vowel, add · Kaṭapayādi (consonants), Tamil (vowels), Bhūta-saṅkhyā (words): right → left']], {txt:true})}
  <div class="formula"><span class="f">log 2 = 0.3010</span><span class="f">log 3 = 0.4771</span><span class="f">log 5 = 0.6990</span><span class="f">log 7 = 0.8451</span></div></section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Reading remainders top → bottom; forgetting the last quotient 1.</li><li>aᵐ + aⁿ ≠ aᵐ⁺ⁿ; log(M + N) ≠ log M + log N; (log M)ᵖ ≠ p log M.</li><li>Not checking that the log's argument is positive after solving.</li><li>Negative mantissa: −1.2572 = <span style="text-decoration:overline">2</span>.7428.</li><li>Āryabhaṭa: add the syllable values (don't write them side by side); the other systems: reverse the digits.</li>
  <li>Book slips: (√3)ⁿ MCQ answer is 64; Q33 z = 3 (key 4); CYP 1.1 Q2 binary of the last number; CYP 1.4 decimal places; bacteria example ≈ 26.4 h; conversion factor 0.4343.</li></ul></section>`;

LAB.examples = EX1;

/* ================= LAB01 UPGRADE (2026-12-06): an animation + example dropdown + commerce cards on every concept tab =================
   xbox ids: bn (Binary) · ix (Indices) · lg (Logarithms) · tb (Log tables) · bw (Bhartiya). Every item = {id, t, tag, q, steps, k, d, biz};
   k/d drive the scene (and tests/test01.py re-solves k/d in Python). Book items reuse the verified EX1 steps. */
document.head.insertAdjacentHTML('beforeend', `<style>
.u1row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:7px 0;border-bottom:1px dashed var(--line)}
.u1row .l{font-family:var(--f-mono);font-size:13.5px;min-width:0;overflow-wrap:anywhere}
.u1tiles{display:inline-flex;flex-wrap:wrap;gap:3px;align-items:center}
.u1t{display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:28px;padding:0 5px;border-radius:7px;background:color-mix(in srgb,var(--a2) 16%,var(--paper));border:1px solid var(--a2);font:600 12.5px var(--f-mono)}
.u1t.neg{background:color-mix(in srgb,var(--a1) 14%,var(--paper));border-color:var(--a1)}
.u1t.txt{background:var(--accent-soft);border-color:var(--accent)}
.u1fin{margin-top:8px;font-size:16px}
.u1svg{width:100%;height:auto;display:block}
.u1svg text{font-family:var(--f-mono)}
</style>`);
const u1seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const u1Lbl = s => { s = s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); return s.length > 58 ? s.slice(0, 56) + '…' : s; };
const u1Set = (sel, v) => { const e = $(sel); if (!e) return; e.value = v; e.dispatchEvent(new Event('input')); };
const u1Pow = (bl, e) => { bl = /[\/.]/.test(String(bl)) && !/^\d+\.?\d*$/.test(String(bl)) || String(bl).includes('/') ? `(${bl})` : bl; return Number.isInteger(e) ? `${bl}${supS(e)}` : `${bl}^(${fr(e)})`; };
function u1FromEx(id, k, d, extra){ const e = EX1.find(x => x.id === id), r = buildEx(e);
  return Object.assign({id, t:u1Lbl(e.q), tag:'Book', q:`${e.q} <span class="note">(${e.src})</span>`, steps:r.steps, k, d}, extra || {}); }
const u1Scene = id => `<div class="scene"><div id="${id}G" style="min-width:0"></div><div id="${id}R" style="min-width:0"></div></div>`;
const u1Sec = (id, lbl, items, gen, load, intro) => `
 <section class="panel"><h3>Watch it build up</h3><p class="note">${intro}</p>
  ${player(id, lbl)}${u1Scene(id)}
  <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
  ${xbox(id, {items, gen, load, label:'Examples', preGen:3})}</section>`;
const u1Biz = cards => `<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${cards.map(c => bizCard(c[0], c[1])).join('')}</div></section>`;
function u1Cells(cells, o = {}){   // a row of boxes: {v, sub, sub2, cls:'on'|'hot'|'q'|'dim'}; o.pt = decimal point position (between boxes)
  const n = cells.length, cw = o.cw || 46, W = Math.max(n * cw + 16, o.minW || 240), H = o.h || 96, x0 = (W - n * cw) / 2;
  let g = '';
  cells.forEach((c, i) => { const x = x0 + i * cw + 3, fill = c.cls === 'on' ? 'color-mix(in srgb,var(--a2) 22%,var(--paper))' : c.cls === 'hot' ? 'var(--hl)' : 'var(--paper)';
    g += `<rect x="${x}" y="8" width="${cw - 6}" height="44" rx="7" style="fill:${fill};stroke:${c.cls === 'q' ? 'var(--line)' : c.cls === 'hot' ? 'var(--a1)' : 'var(--muted)'};stroke-width:${c.cls === 'hot' ? 2.2 : 1.2}" ${c.cls === 'q' ? 'stroke-dasharray="4 3"' : ''}/>`;
    g += `<text x="${x + (cw - 6) / 2}" y="38" text-anchor="middle" style="font-size:${cw < 40 ? 17 : 21}px;font-weight:600;fill:${c.cls === 'q' || c.cls === 'dim' ? 'var(--muted)' : 'var(--ink)'};opacity:${c.cls === 'dim' ? .4 : 1}">${c.v}</text>`;
    if (c.sub != null) g += `<text x="${x + (cw - 6) / 2}" y="68" text-anchor="middle" style="font-size:11.5px;fill:var(--muted)">${c.sub}</text>`;
    if (c.sub2 != null) g += `<text x="${x + (cw - 6) / 2}" y="84" text-anchor="middle" style="font-size:11px;fill:var(--muted)">${c.sub2}</text>`; });
  if (o.pt != null) g += `<circle cx="${x0 + o.pt * cw}" cy="58" r="5.5" style="fill:var(--a1)"/>`;
  return `<svg class="u1svg" viewBox="0 0 ${W} ${H}" style="max-width:${Math.max(W, 260)}px" role="img" aria-label="${o.aria || 'digits'}">${g}</svg>`;
}

/* ---------- Binary ---------- */
function u1Bin(k, d, o = {}){
  let steps;
  if (k === 'd2b') steps = T1.d2b(d).steps;
  else if (k === 'b2d') steps = T1.b2d(d).steps;
  else if (k === 'tz'){ const odd = d.n / 2 ** d.k; steps = [`Take out the factors of 2: ${fmt(d.n, 0)} = 2${supS(d.k)} × ${odd}, and ${odd} is odd`, `${odd} in binary is ${toBin(odd)}: an odd number ends in 1`, 'Multiplying by 2 shifts every bit one place to the left and puts a 0 at the right end', `${d.k} factors of 2 ⇒ ${d.k} zeros: ${fmt(d.n, 0)} = (${toBin(d.n)})₂`, `Answer: <b>${d.k}</b> zeros at the right end`]; }
  else steps = ['1 bit gives 2 patterns (0 or 1). Each extra bit doubles the count, because the new bit can be 0 or 1 for every old pattern', `${d.n} bits: 2 × 2 × … (${d.n} times) = 2${supS(d.n)}`, `The codes run from 0 to 2${supS(d.n)} − 1 = ${fmt(2 ** d.n - 1, 0)}, which is ${'1'.repeat(d.n)} in binary`, `Answer: <b>${fmt(2 ** d.n, 0)}</b> different codes`];
  return {id:o.id, t:o.t, tag:o.tag || 'New', q:o.q, steps, k, d, biz:o.biz};
}
function bnScene(it, t){
  const G = $('#bnG'), R = $('#bnR'); if (!G || !R) return; const d = it.d;
  if (it.k === 'd2b'){
    const n = d.n, bits = toBin(n), L = bits.length, rows = []; let q = n; while (q > 1){ rows.push([q, Math.floor(q / 2), q % 2]); q = Math.floor(q / 2); }
    const u = u1seg(t, 0, 0.8), k = Math.min(rows.length, Math.floor(u * rows.length + 1e-9)), lead = t >= 0.85;
    const cells = bits.split('').map((b, i) => { const r = L - 1 - i, known = r < k || (i === 0 && lead);
      return {v:known ? b : '?', sub:`2${supS(r)}`, sub2:L <= 13 ? fmt(2 ** r, 0) : null, cls:!known ? 'q' : ((r === k - 1 && !lead) || (i === 0 && lead && t < 1)) ? 'hot' : b === '1' ? 'on' : ''}; });
    G.innerHTML = u1Cells(cells, {cw:L > 12 ? 40 : 46, aria:'binary digits filling in from the right'});
    R.innerHTML = `<div class="lbl">Divide by 2, keep the remainder</div><div class="atw"><table class="atab"><tr><th>÷ 2</th><th>quotient</th><th>remainder</th></tr>${rows.map((r, i) => `<tr class="${i === k - 1 ? 'hot' : ''}"><td>${i < k ? r[0] + ' ÷ 2' : '…'}</td><td>${i < k ? r[1] : ''}</td><td>${i < k ? '<b>' + r[2] + '</b>' : ''}</td></tr>`).join('')}</table></div>
      <p class="note">${t >= 1 ? `Read the last quotient 1, then the remainders from the bottom up: <b>(${bits})₂</b>. Check: ${bits.split('').map((b, i) => b === '1' ? fmt(2 ** (L - 1 - i), 0) : null).filter(Boolean).join(' + ')} = ${fmt(n, 0)} ✓` : lead ? 'The last quotient (1) is the leading bit.' : 'Each remainder is the next bit, filling in from the RIGHT.'}</p>`;
  } else if (it.k === 'b2d'){
    const b = d.b, L = b.length, u = u1seg(t, 0, 0.9), k = Math.min(L, Math.floor(u * L + 1e-9)); let sum = 0; const terms = [];
    for (let r = 0; r < k; r++) if (b[L - 1 - r] === '1'){ sum += 2 ** r; terms.push(2 ** r); }
    G.innerHTML = u1Cells(b.split('').map((x, i) => { const r = L - 1 - i, seen = r < k; return {v:x, sub:`2${supS(r)}`, sub2:L <= 13 ? fmt(2 ** r, 0) : null, cls:!seen ? 'dim' : r === k - 1 && t < 1 ? 'hot' : x === '1' ? 'on' : ''}; }), {aria:'binary place values being added'});
    R.innerHTML = `<div class="lbl">Scan from the right, add the place values that are ON</div><div class="stats-row"><div class="stat"><span>places read</span><b>${k} / ${L}</b></div><div class="stat acc"><span>running total</span><b>${fmt(sum, 0)}</b></div></div>
      <p class="note">${terms.slice().reverse().map(v => fmt(v, 0)).join(' + ') || '0'}${t >= 1 ? ` = <b>${fmt(parseInt(b, 2), 0)}</b>` : ''}</p>`;
  } else if (it.k === 'tz'){
    const odd = d.n / 2 ** d.k, s = Math.min(d.k, Math.floor(u1seg(t, 0.12, 0.9) * d.k + 1e-9)), bits = toBin(odd) + '0'.repeat(s);
    G.innerHTML = u1Cells(bits.split('').map((x, i) => ({v:x, cls:i >= bits.length - s ? 'hot' : x === '1' ? 'on' : ''})), {cw:bits.length > 12 ? 36 : 46, h:60, aria:'binary shifting left as factors of 2 are multiplied in'});
    R.innerHTML = `<div class="lbl">× 2 = shift left and add a 0</div><p style="font-family:var(--f-mono)">${odd} × 2${supS(s)} = ${fmt(odd * 2 ** s, 0)}</p><p class="note">${s} of ${d.k} factors of 2 multiplied in.${t >= 1 ? ` <b>${d.k} zeros</b> at the right end.` : ''}</p>`;
  } else {   // cap: n bits
    const m = Math.max(1, Math.min(d.n, 1 + Math.floor(u1seg(t, 0, 0.9) * (d.n - 1) + 1e-9)));
    G.innerHTML = u1Cells(Array.from({length:d.n}, (_, i) => ({v:i >= d.n - m ? '1' : '·', sub:`2${supS(d.n - 1 - i)}`, cls:i >= d.n - m ? (i === d.n - m && t < 1 ? 'hot' : 'on') : 'dim'})), {cw:d.n > 12 ? 36 : 46, h:76, aria:'bits added one at a time, doubling the codes'});
    R.innerHTML = `<div class="lbl">Every new bit doubles the patterns</div><div class="atw"><table class="atab"><tr><th>bits</th><th>patterns</th></tr>${Array.from({length:m}, (_, i) => `<tr class="${i === m - 1 ? 'hot' : ''}"><td>${i + 1}</td><td>2${supS(i + 1)} = ${fmt(2 ** (i + 1), 0)}</td></tr>`).join('')}</table></div>${t >= 1 ? `<p class="note">Largest code = ${'1'.repeat(d.n)} = ${fmt(2 ** d.n - 1, 0)}.</p>` : ''}`;
  }
}
const bnLoad = it => { const v = it.k === 'd2b' || it.k === 'tz' ? it.d.n : it.k === 'b2d' ? parseInt(it.d.b, 2) : 2 ** it.d.n - 1; if (v <= 65535) u1Set('#bD', v); playLoop('bn', 2.5 + 0.35 * (it.k === 'cap' ? it.d.n : toBin(v).length), t => bnScene(it, t), 1); };
const BN_ITEMS = [
  ...['b1', 'b2', 'b3', 'b4', 'b5', 'b10'].map(id => u1FromEx(id, 'd2b', {n:EX1.find(e => e.id === id).p.n})),
  ...['b6', 'b7', 'b8'].map(id => u1FromEx(id, 'b2d', {b:EX1.find(e => e.id === id).p.b})),
  u1FromEx('b9', 'tz', {n:23456, k:5}),
  u1Bin('cap', {n:10}, {id:'bnc1', tag:'Commerce', t:'Product codes: how many with 10 bits?', q:'A shop\'s billing software gives every product a 10-bit code. How many different products can it number?', biz:'Inventory and billing systems store item codes in binary. Each extra bit doubles the number of products the shop can label, so planners pick the code length from the size of the catalogue.'}),
  u1Bin('b2d', {b:'11111111'}, {id:'bnc2', tag:'Commerce', t:'One byte: the largest stock count', q:'A stock counter is stored in one byte (8 bits). What is the largest count it can hold? (Convert (11111111)₂ to decimal.)', biz:'If stock goes above 255, a one-byte counter "rolls over" to 0. Real systems use more bytes so counts and amounts never overflow.'}),
  u1Bin('d2b', {n:150}, {id:'bnc3', tag:'Commerce', t:'A price of ₹150 inside the computer', q:'A point-of-sale machine stores the price ₹150 in binary. Write it.', biz:'Every price, quantity and bill total is stored inside the till as bits; the screen converts it back to decimal for the customer.'}),
  u1Bin('cap', {n:8}, {id:'bne1', tag:'Exam', t:'How many values can one byte hold?', q:'MCQ: one byte (8 bits) can store how many different values? (a) 8 (b) 255 (c) 256 (d) 16'}),
  u1Bin('tz', {n:96, k:5}, {id:'bne2', tag:'Exam', t:'Zeros at the end of 96 in binary', q:'96 = 2⁵ × 3. Without dividing, how many 0s are at the right end of 96 in binary?'}),
  u1Bin('d2b', {n:64}, {id:'bne3', tag:'Exam', t:'2⁶ in binary', q:'Write 64 = 2⁶ in binary. How many zeros follow the 1?'}),
];
const bnGen = () => Math.random() < 0.5 ? (() => { const n = rnd(5, 1000); return u1Bin('d2b', {n}, {t:`Convert ${n} to binary`, q:`Convert ${n} to binary.`}); })() : (() => { const b = toBin(rnd(5, 600)); return u1Bin('b2d', {b}, {t:`Convert (${b})₂ to decimal`, q:`Convert (${b})₂ to decimal.`}); })();
const U1RN = {bin:RN.bin, ind:RN.ind, log:RN.log, tab:RN.tab, bh:RN.bh};
RN.bin = () => U1RN.bin() + u1Sec('bn', 'remainders fill the bits from the right', BN_ITEMS, bnGen, bnLoad, 'Press Play: the division ladder grows one row at a time and each remainder drops into the bit strip from the right. Binary → decimal examples scan the places and add those that are ON.') + u1Biz([
  ['Everything in a shop computer is bits', 'Prices, quantities, bar-codes and bill totals are stored as 0s and 1s. The till converts them to decimal only for the screen and the printed bill.'],
  ['How long should a code be?', 'n bits give 2ⁿ codes. A shop with 3,000 items needs 12 bits (2¹² = 4,096), because 11 bits (2,048) are not enough.'],
  ['Bytes, KB and MB on your bill', 'A byte is 8 bits. Data packs and cloud storage are priced per GB, and 1 KB = 2¹⁰ = 1,024 bytes, which is why binary powers appear on phone and internet bills.']]);

/* ---------- Indices ---------- */
const u1R = (l, b, e, bl) => ({l, b, e, bl});
function ixScene(it, t){
  const G = $('#ixG'), R = $('#ixR'); if (!G || !R) return; const rows = it.d.rows, nR = rows.length;
  let h = '';
  rows.forEach((r, i) => { const u = u1seg(t, i / (nR + 0.7), (i + 1) / (nR + 0.7)), bl = r.bl || (typeof r.b === 'number' ? fr(r.b) : '');
    if (u <= 0){ h += `<div class="u1row" style="opacity:.3"><span class="l">${r.l}</span><span class="note">…</span></div>`; return; }
    let tiles = '';
    if (r.e != null && Number.isInteger(r.e) && Math.abs(r.e) <= 12){ const k = Math.abs(r.e), shown = Math.ceil(u * Math.max(k, 1) - 1e-9);
      tiles = r.e === 0 ? '<span class="u1t txt">1</span>' : `${r.e < 0 ? '<span class="note">1 ÷ (</span>' : ''}${Array.from({length:k}, (_, j) => `<span class="u1t ${r.e < 0 ? 'neg' : ''}" style="opacity:${j < shown ? 1 : .15}">${bl}</span>`).join('<span class="note">×</span>')}${r.e < 0 ? '<span class="note">)</span>' : ''}`; }
    else if (r.e != null) tiles = `<span class="u1t txt">${u1Pow(bl, r.e)}</span>`;
    const val = r.e == null ? '' : ` = ${u1Pow(bl, r.e)}${u >= 1 ? ` = <b>${fr(r.b ** r.e)}</b>` : ''}`;
    h += `<div class="u1row"><span class="l">${r.l}</span><span class="u1tiles">${tiles}</span><span class="l">${val}</span></div>`; });
  if (t >= nR / (nR + 0.7)) h += `<div class="u1fin">${it.d.fin}</div>`;
  G.innerHTML = h;
  R.innerHTML = `<div class="lbl">Count the copies</div><ul class="clean"><li>× adds the counts: aᵐ·aⁿ = aᵐ⁺ⁿ</li><li>÷ cancels them: aᵐ ÷ aⁿ = aᵐ⁻ⁿ</li><li>A power of a power multiplies: (aᵐ)ⁿ = aᵐⁿ</li><li>a⁻ⁿ = 1 ÷ aⁿ (orange tiles are divided)</li><li>a^(1/q) = q-th root: split the copies into q equal groups</li></ul>${it.d.law ? `<p class="note"><b>Here:</b> ${it.d.law}</p>` : ''}`;
}
const ixLoad = it => { if (it.k === 'frac'){ u1Set('#fb', it.d.p ** it.d.a); u1Set('#fp', it.d.m); u1Set('#fq', it.d.n); } playLoop('ix', 2 + 1.2 * it.d.rows.length, t => ixScene(it, t), 1); };
function u1Ind(k, d, o = {}){
  let rows, fin, steps, law;
  if (k === 'pow'){ const v = d.a * d.b ** d.n; rows = [u1R(`${d.what}: ×${d.b} every ${d.per}, ${d.n} times`, d.b, d.n)]; fin = `${d.a === 1 ? '' : fmt(d.a, 0) + ' × '}${d.b}${supS(d.n)} = <b>${fmt(v, 0)}</b>`; law = `${d.n} ${d.per}s = ${d.n} copies of ${d.b}`;
    steps = [`Each ${d.per} multiplies by ${d.b}, so after ${d.n} ${d.per}s the factor is ${d.b} × ${d.b} × … (${d.n} times) = ${d.b}${supS(d.n)}`, `${d.b}${supS(d.n)} = ${fmt(d.b ** d.n, 0)}`].concat(d.a === 1 ? [] : [`${fmt(d.a, 0)} × ${fmt(d.b ** d.n, 0)} = ${fmt(v, 0)}`], [`Answer: <b>${d.unit || ''}${fmt(v, 0)}</b>`]); }
  else if (k === 'quot'){ const v = d.b ** (d.m - d.n); rows = [u1R(d.big, d.b, d.m), u1R(d.small, d.b, d.n), u1R('divide: cancel the common copies', d.b, d.m - d.n)]; fin = `${d.b}${supS(d.m)} ÷ ${d.b}${supS(d.n)} = ${d.b}${supS(d.m - d.n)} = <b>${fmt(v, 0)}</b>`; law = 'aᵐ ÷ aⁿ = aᵐ⁻ⁿ';
    steps = [`${d.big} and ${d.small}: same base ${d.b}`, `Divide ⇒ subtract the indices: ${d.b}${supS(d.m)} ÷ ${d.b}${supS(d.n)} = ${d.b}${supS(d.m - d.n)} [aᵐ ÷ aⁿ = aᵐ⁻ⁿ]`, `${d.b}${supS(d.m - d.n)} = ${fmt(v, 0)}`, `Answer: <b>${fmt(v, 0)}</b>`]; }
  else if (k === 'frac'){ const base = d.p ** d.a, e = d.a * d.m / d.n, v = d.p ** e; rows = [u1R(`${base} as a power of ${d.p}`, d.p, d.a), u1R(`${base}^(1/${d.n}): ${d.a} copies in ${d.n} equal groups`, d.p, d.a / d.n), u1R(`${base}^(${d.m}/${d.n})`, d.p, e)]; fin = `${base}^(${d.m}/${d.n}) = <b>${fr(v)}</b>`; law = `(${d.p}${supS(d.a)})^(${d.m}/${d.n}) = ${d.p}^(${d.a} × ${d.m}/${d.n}) = ${u1Pow(d.p, e)}`;
    steps = [`Write the base with a prime base: ${base} = ${d.p}${supS(d.a)}`, `Power of a power ⇒ multiply the indices: ${d.p}^(${d.a} × ${d.m}/${d.n}) = ${u1Pow(d.p, e)}`, d.m < 0 ? `A negative index means a reciprocal: ${u1Pow(d.p, e)} = 1/${d.p}${supS(-e)} = 1/${d.p ** -e}` : `${u1Pow(d.p, e)} = ${fr(v)}`, `Answer: <b>${fr(v)}</b>`]; }
  else if (k === 'lawx'){ const e = d.m + d.n - d.k, v = d.b ** e; rows = [u1R(`${d.b}${supS(d.m)} × ${d.b}${supS(d.n)}`, d.b, d.m + d.n), u1R(`then ÷ ${d.b}${supS(d.k)}`, d.b, e)]; fin = `(${d.b}${supS(d.m)} × ${d.b}${supS(d.n)}) ÷ ${d.b}${supS(d.k)} = ${d.b}${supS(e)} = <b>${fr(v)}</b>`; law = 'add for ×, subtract for ÷';
    steps = ['Same base, so work with the indices only', `× adds: ${d.m} + (${d.n}) = ${d.m + d.n}`, `÷ subtracts: ${d.m + d.n} − ${d.k} = ${e}`, `${d.b}${supS(e)} = ${fr(v)}${e === 0 ? ' (any non-zero number to the power 0 is 1)' : ''}`, `Answer: <b>${fr(v)}</b>`]; }
  else { const c = d.b ** (d.k + d.s) - d.b ** d.k, rhs = c * d.b ** d.n; rows = [u1R(`${d.b}^(n+${d.k + d.s}) = ${d.b}ⁿ · ${d.b}${supS(d.k + d.s)}`, d.b, d.k + d.s), u1R(`${d.b}^(n+${d.k}) = ${d.b}ⁿ · ${d.b}${supS(d.k)}`, d.b, d.k), u1R(`${d.b}ⁿ = ${fr(rhs)} ÷ ${c}`, d.b, d.n)]; fin = `<b>n = ${d.n}</b>`; law = 'take the smaller power out as a common factor';
    steps = [`Take ${d.b}ⁿ common: ${d.b}ⁿ(${d.b ** (d.k + d.s)} − ${d.b ** d.k}) = ${fr(rhs)}`, `${d.b}ⁿ × ${c} = ${fr(rhs)} ⇒ ${d.b}ⁿ = ${fr(d.b ** d.n)}`, `${fr(d.b ** d.n)} = ${d.b}${supS(d.n)}, so compare the indices`, `Answer: <b>n = ${d.n}</b>`]; }
  return {id:o.id, t:o.t, tag:o.tag || 'New', q:o.q, steps, k, d:Object.assign({}, d, {rows, fin, law}), biz:o.biz};
}
const IX_ROWS = {
  i1:[[u1R('(6^(3/2))^(2/3)', 6, 1), u1R('4^(3/4 × 4)', 4, 3), u1R('(3⁵)^(1/5)', 3, 1)], '4 × 6 + 64 + 2 × 3 = <b>94</b>', '(aᵐ)ⁿ = aᵐⁿ'],
  i2:[[u1R('√(1/4) = (2⁻²)^(1/2)', 2, -1), u1R('(0.01)^(−1/2) = (10⁻²)^(−1/2)', 10, 1), u1R('27^(2/3) = (3³)^(2/3)', 3, 2)], '1/2 + 10 − 9 = <b>3/2</b>', 'write every number as a power of a prime'],
  i3:[[u1R('5ⁿ⁺² = 5ⁿ · 5²', 5, 2), u1R('6·5ⁿ⁺¹ = 5ⁿ · 6 · 5¹', 5, 1), u1R('2·5ⁿ⁺¹ = 5ⁿ · 2 · 5¹', 5, 1)], '5ⁿ(25 − 30) ÷ 5ⁿ(13 − 10) = <b>−5/3</b>', '5ⁿ cancels top and bottom'],
  i4:[[u1R('6561 = 3⁸', 3, 8), u1R('6561^(0.14 + 0.11) = 3^(8 × 1/4)', 3, 2)], '<b>9</b>', 'same base: add the indices 0.14 + 0.11 = 0.25'],
  i5:[[u1R('6561 = 3⁸ = (√3)¹⁶ ⇒ n = 16', 3, 8), u1R('√16', 16, 0.5), u1R('16^(3/2) = (√16)³', 4, 3)], '<b>64</b> (the book key prints 16)', 'a^(p/q) = (q-th root of a)ᵖ'],
  i6:[[u1R('3ⁿ⁺⁴ = 3ⁿ · 3⁴', 3, 4), u1R('3ⁿ⁺² = 3ⁿ · 3²', 3, 2), u1R('3ⁿ = 8/72 = 1/9', 3, -2)], '<b>n = −2</b>', 'take 3ⁿ out as a common factor'],
  i7:[[u1R('36¹²⁰ = (36³)⁴⁰', 36, 3), u1R('36x = 36³ ⇒ x = 36²', 36, 2)], '<b>x = 1296</b>', 'equal 40th powers ⇒ equal bases'],
  i8:[[u1R('2³', 2, 3), u1R('5ˣ = 36 ÷ 8 = 4.5;  5ˣ⁺¹ = 5ˣ · 5¹', 5, 1)], '4.5 × 5 = <b>22.5</b>', 'aᵐ⁺ⁿ = aᵐ · aⁿ'],
  i9:[[u1R('3⁻² = 1/9', 3, -2), u1R('5⁻² = 1/25', 5, -2), u1R('(3⁻² − 5⁻²)⁻¹ = (16/225)⁻¹ = (15/4)²', 3.75, 2, '15/4'), u1R('square root', 3.75, 1, '15/4')], '<b>15/4</b>', 'divide ⇒ subtract the indices: 17 − 18 = −1'],
  i10:[[u1R('1024^(n/5) × 4^(2n+1) ÷ (16ⁿ × 4ⁿ⁻¹): every base is a power of 2', null, null), u1R('indices: 2n + (4n + 2) − 4n − (2n − 2) = 4', 2, 4)], '<b>16</b>', 'turn every base into 2, then add/subtract the indices'],
  i11:[[u1R('(b/a)^(x−7) = (a/b)^(7−x): flip the base, change the sign', null, null), u1R('same base ⇒ x − 2 = 7 − x', null, null)], '2x = 9 ⇒ <b>x = 4.5</b>', '(b/a)ⁿ = (a/b)⁻ⁿ'],
  i12:[[u1R('0.04 = 1/25 = 5⁻²', 5, -2), u1R('(5⁻²)^(−2.5)', 5, 5)], '<b>3125</b>', '(−2) × (−2.5) = 5'],
  i13:[[u1R('81 = 3⁴', 3, 4), u1R('81^(1/4)', 3, 1), u1R('81^(3/4)', 3, 3), u1R('81^(−3/4)', 3, -3)], '<b>1/27</b>', 'negative index ⇒ reciprocal'],
  i14:[[u1R('6561^(1/2)', 3, 4), u1R('6561^(1/4)', 3, 2), u1R('6561^(1/8)', 3, 1)], '81 + 9 + 3 = <b>93</b>', '6561 = 3⁸'],
};
const IX_ITEMS = [
  ...Object.keys(IX_ROWS).map(id => u1FromEx(id, 'rows', {rows:IX_ROWS[id][0], fin:IX_ROWS[id][1], law:IX_ROWS[id][2]})),
  u1Ind('pow', {a:5000, b:2, n:6, what:'Sales', per:'year', unit:'₹'}, {id:'ixc1', tag:'Commerce', t:'Sales that double every year', q:'A start-up\'s monthly sales of ₹5,000 double every year. What will the monthly sales be after 6 years?', biz:'Doubling is repeated multiplication, so growth is written as a power: 5000 × 2⁶. Investors use powers like this to project sales.'}),
  u1Ind('quot', {b:10, m:7, n:5, big:'1 crore = 10⁷', small:'1 lakh = 10⁵'}, {id:'ixc2', tag:'Commerce', t:'How many lakhs make a crore?', q:'1 crore = 10⁷ and 1 lakh = 10⁵. How many lakhs make one crore?', biz:'Indian accounts are written in lakhs and crores. Dividing powers of 10 converts between them instantly: ₹3.5 crore = 350 lakh.'}),
  u1Ind('quot', {b:2, m:20, n:10, big:'1 MB = 2²⁰ bytes', small:'1 KB = 2¹⁰ bytes'}, {id:'ixc3', tag:'Commerce', t:'How many KB in 1 MB?', q:'In computing, 1 MB = 2²⁰ bytes and 1 KB = 2¹⁰ bytes. How many KB are there in 1 MB?', biz:'Data plans and storage are sold in KB, MB and GB, each 2¹⁰ = 1,024 times the last.'}),
  u1Ind('pow', {a:1, b:3, n:4, what:'New customers', per:'month'}, {id:'ixc4', tag:'Commerce', t:'Referral chain: 3 new customers each', q:'In a referral scheme, every new customer brings 3 more the next month. Starting from 1 customer in month 0, how many new customers join in month 4?', biz:'Referral and word-of-mouth growth is a power: 3ⁿ grows very fast, which is why such schemes either boom or run out of people.'}),
  u1Ind('frac', {p:2, a:3, m:-2, n:3}, {id:'ixe1', tag:'Exam', t:'Evaluate 8^(−2/3)', q:'Evaluate 8^(−2/3).'}),
  u1Ind('frac', {p:3, a:3, m:4, n:3}, {id:'ixe2', tag:'Exam', t:'Evaluate 27^(4/3)', q:'Evaluate 27^(4/3).'}),
  u1Ind('lawx', {b:2, m:5, n:-3, k:2}, {id:'ixe3', tag:'Exam', t:'Simplify (2⁵ × 2⁻³) ÷ 2²', q:'Simplify (2⁵ × 2⁻³) ÷ 2².'}),
];
function ixGen(){ if (Math.random() < 0.6){ for (;;){ const p = pick([2, 3, 5]), a = rnd(2, 4), m = rnd(1, 4) * pick([1, -1]), n = pick([2, 3, 4]), g = (x, y) => y ? g(y, x % y) : Math.abs(x);
      if (m * a % n || g(m, n) !== 1 || p ** a > 700) continue; return u1Ind('frac', {p, a, m, n}, {t:`Evaluate ${p ** a}^(${m}/${n})`, q:`Evaluate ${p ** a}^(${m}/${n}).`}); } }
  const b = pick([2, 3, 5]), k = rnd(1, 3), s = pick([1, 2]), n = rnd(-3, 3), rhs = (b ** (k + s) - b ** k) * b ** n;
  return u1Ind('eqn', {b, k, s, n}, {t:`Solve ${b}^(n+${k + s}) − ${b}^(n+${k}) = ${fr(rhs)}`, q:`If ${b}^(n+${k + s}) − ${b}^(n+${k}) = ${fr(rhs)}, find n.`}); }
RN.ind = () => U1RN.ind() + u1Sec('ix', 'copies appear, then combine', IX_ITEMS, ixGen, ixLoad, 'Press Play: each line rewrites a number as copies of a prime base (green tiles; orange tiles are divided). Counting tiles is all the laws of indices do.') + u1Biz([
  ['Growth is a power', 'Anything that grows by the same factor every period, like sales doubling or money growing 10 % a year, is start × factorⁿ. Compound interest in Chapter 13 is exactly (1 + r)ⁿ.'],
  ['Lakhs, crores and standard form', '1 lakh = 10⁵ and 1 crore = 10⁷. Big companies report in crores; economists write a GDP of 3.9 × 10¹² dollars in standard form.'],
  ['Shrinking by a factor', 'A machine losing 10 % of its value a year is worth 0.9ⁿ of its cost after n years (depreciation, Accountancy Ch 15). A negative index undoes growth: 2⁻³ = 1/8.']]);

/* ---------- Logarithms ---------- */
const u1V = v => { if (Math.abs(v) >= 1e5 || (Math.abs(v) < 1e-3 && v)) return v.toPrecision(3); const r = Math.round(v); if (Math.abs(v - r) < 1e-9) return fmt(r, 0); const q = Math.round(1 / v); if (q > 1 && Math.abs(1 / v - q) < 1e-9) return `1/${q}`; return fmt(v, 3); };
function lgScene(it, t){
  const G = $('#lgG'), R = $('#lgR'); if (!G || !R) return; const {b, x, bl} = it.d, N = b ** x;
  const lo = Math.min(0, Math.floor(x + 1e-9)), hi = Math.max(1, Math.ceil(x - 1e-9)), W = 640, H = 172, Y = 112, Xf = v => 36 + (v - lo) / (hi - lo) * (W - 72), ls = Math.ceil((hi - lo) / 8);
  const u = u1seg(t, 0.04, 0.86), s = u * x, sg = x < 0 ? -1 : 1, full = Math.floor(Math.abs(s) + 1e-9);
  let g = `<line x1="${Xf(lo)}" x2="${Xf(hi)}" y1="${Y}" y2="${Y}" style="stroke:var(--muted);stroke-width:1.5"/>`;
  for (let k = lo; k <= hi; k++){ g += `<line x1="${Xf(k)}" x2="${Xf(k)}" y1="${Y - 6}" y2="${Y + 6}" style="stroke:var(--muted)"/>`;
    if ((k - lo) % ls === 0 || k === 0) g += `<text x="${Xf(k)}" y="${Y + 24}" text-anchor="middle" style="font-size:13px;fill:var(--muted)">${k}</text><text x="${Xf(k)}" y="${Y + 42}" text-anchor="middle" style="font-size:12px;fill:var(--accent)">${u1V(b ** k)}</text>`; }
  const arc = (a, c, col) => { const xa = Xf(a), xc = Xf(c), hg = Math.min(32, 8 + Math.abs(xc - xa) * 0.4); return `<path d="M${xa},${Y} Q${(xa + xc) / 2},${Y - 2 * hg} ${xc},${Y}" fill="none" style="stroke:${col};stroke-width:2.2"/>`; };
  for (let j = 0; j < full; j++) g += arc(j * sg, (j + 1) * sg, 'var(--a2)');
  if (Math.abs(s) - full > 1e-6) g += arc(full * sg, s, 'var(--a3)');
  const tx = Xf(s), cur = b ** s;
  if (t >= 0.9) g += `<line x1="${Xf(x)}" x2="${Xf(x)}" y1="30" y2="${Y - 8}" style="stroke:var(--a1);stroke-dasharray:4 3"/>`;
  g += `<circle cx="${tx}" cy="${Y}" r="7" style="fill:var(--a1)"/><text x="${Math.max(90, Math.min(W - 90, tx))}" y="22" text-anchor="middle" style="font-size:14px;fill:var(--ink);font-weight:600">${u1Pow(bl, +s.toFixed(3))} = ${u1V(cur)}</text>`;
  G.innerHTML = `<svg class="u1svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="exponent ruler: hops of multiply by the base">${g}</svg><p class="note">Black numbers: the power (number of hops). Blue numbers: ${bl} to that power. A hop to the right multiplies by ${bl}; a hop to the left divides by ${bl}.</p>`;
  R.innerHTML = `<div class="stats-row"><div class="stat"><span>hops so far</span><b>${fr(+s.toFixed(4), 4)}</b></div><div class="stat acc"><span>value reached</span><b>${u1V(cur)}</b></div></div>
    <p class="note">${t >= 0.9 ? `${bl} to the power ${fr(+x.toFixed(4), 4)} lands on ${u1V(N)}, so <b>log<sub>${bl}</sub> ${u1V(N)} = ${fr(+x.toFixed(4), 4)}</b>.${Math.abs(x - Math.round(x)) > 1e-6 ? ' A part-hop gives a fractional log.' : ''}` : 'A log counts the hops: how many times must you multiply by the base to reach N?'}</p>${it.d.note ? `<p class="note">${it.d.note}</p>` : ''}`;
}
const lgLoad = it => { if (it.d.b > 0 && it.d.b !== 1 && Math.abs(it.d.x) <= 8){ u1Set('#lb', +it.d.b.toFixed(4)); u1Set('#lx', +it.d.x.toFixed(4)); } playLoop('lg', 2.5 + 0.25 * Math.min(24, Math.abs(it.d.x)), t => lgScene(it, t), 1); };
const u1Root = b => { for (const c of [2, 3, 5, 7, 10]){ const u = Math.round(Math.log(b) / Math.log(c)); if (u >= 1 && c ** u === b) return [c, u]; } return [b, 1]; };
function u1Log(k, d, o = {}){
  let steps, sc;
  if (k === 'lb'){ const N = Math.round(d.b ** d.k * 1e9) / 1e9, [c, u] = u1Root(d.b), v = u * d.k;
    steps = [`Let log${subS(d.b)} ${fr(N)} = x ⇒ ${d.b}ˣ = ${fr(N)} ("${d.b} to which power gives ${fr(N)}?")`, c === d.b ? `${fr(N)} = ${u1Pow(c, v)}` : `Common base ${c}: ${d.b} = ${c}${supS(u)} and ${fr(N)} = ${u1Pow(c, v)}`, `${c === d.b ? '' : `(${c}${supS(u)})ˣ = ${c}^(${u}x), so `}compare the indices: ${u === 1 ? 'x' : u + 'x'} = ${fr(v)}`, `Answer: <b>${fr(d.k)}</b>`]; sc = {b:d.b, x:d.k, bl:String(d.b)}; }
  else if (k === 'pw'){ const v = d.b ** d.n; steps = [`log${subS(d.b)} x = ${d.n} means ${d.b}${supS(d.n)} = x (log form ⇄ exponential form)`, `${d.b}${supS(d.n)} = ${fr(v)}`, `Answer: <b>x = ${fr(v)}</b>`]; sc = {b:d.b, x:d.n, bl:String(d.b)}; }
  else if (k === 'dbl' || k === 'grow'){ const f = k === 'dbl' ? 2 : d.f, g = 1 + d.r / 100, n = Math.log(f) / Math.log(g);
    steps = [`Each year multiplies by ${fmt(g, 2)}. We need ${fmt(g, 2)}ⁿ = ${f}`, `Take common logs: n log ${fmt(g, 2)} = log ${f} [log aⁿ = n log a]`, `n = log ${f} ÷ log ${fmt(g, 2)} = ${L10(f).toFixed(4)} ÷ ${L10(g).toFixed(4)} ≈ ${fmt(n, 2)}`, `Answer: <b>≈ ${fmt(n, 2)} years</b>`]; sc = {b:g, x:n, bl:fmt(g, 2)}; }
  else { const e = Math.round(L10(d.ratio)), v = 10 * e; steps = ['Sound level in decibels L = 10 log₁₀(I/I₀)', `I/I₀ = ${fmt(d.ratio, 0)} = 10${supS(e)} ⇒ log₁₀ ${fmt(d.ratio, 0)} = ${e}`, `L = 10 × ${e} = ${v}`, `Answer: <b>${v} dB</b>`]; sc = {b:10, x:e, bl:'10'}; }
  return {id:o.id, t:o.t, tag:o.tag || 'New', q:o.q, steps, k, d:Object.assign({}, d, sc), biz:o.biz};
}
const LG_SC = {l1:{b:Math.SQRT2, x:6, bl:'√2'}, l2:{b:81, x:0.75, bl:'81'}, l3:{b:27, x:2 / 3, bl:'27'}, l4:{b:0.2, x:-2, bl:'0.2', note:'Here N = x + 1 = 25.'}, l5:{b:2, x:3, bl:'2', note:'Here N = x² − 1 = 8.'}, l6:{b:2, x:3, bl:'2'},
  l7:{b:10 ** 0.4, x:3, bl:'x', note:'Here the base is x = 10^0.4 and N = y² = 10^1.2.'}, l8:{b:10, x:2, bl:'10', note:'The whole expression is log 100 − 2.'}, l9:{b:10, x:L10(2), bl:'10'}, l10:{b:10, x:1, bl:'10', note:'This example uses log 10 = 1.'}, l11:{b:10, x:L10(500), bl:'10'},
  a1:{b:10, x:L10(2020), bl:'10'}, a2:{b:2, x:Math.log2(2.5), bl:'2', note:'Here the power is t/20; t = 20 × 1.32 ≈ 26.4 h.'}, a3:{b:1.02, x:19, bl:'1.02', note:'Population = 4.7 × this value.'}, a4:{b:1.02, x:Math.log(2) / Math.log(1.02), bl:'1.02', note:'About 35 hops of ×1.02 double the population.'}};
const LG_BIZ = {a2:'Growth in business (customers, app users, orders) often follows a "doubles every T" rule; a log turns the question "when?" into a division.', a3:'Governments and firms project population to plan markets, schools and housing; logs turn a 19-year power into one addition.', a4:'"When will it double?" is the same question as "how long until my money doubles?", and a log answers both.'};
const LG_ITEMS = [
  ...Object.keys(LG_SC).map(id => u1FromEx(id, 'sc', LG_SC[id], LG_BIZ[id] ? {tag:'Commerce', biz:LG_BIZ[id]} : null)),
  u1Log('dbl', {r:8}, {id:'lgc1', tag:'Commerce', t:'Money doubling at 8 % compound interest', q:'₹1 grows by 8 % a year, compounded yearly. In how many years will it double? Use logs.', biz:'The bankers\' "Rule of 72" says 72 ÷ 8 = 9 years; the log gives 9.01. Logs answer every "how long until…" question in finance.'}),
  u1Log('grow', {r:10, f:1.5}, {id:'lgc2', tag:'Commerce', t:'Sales up 10 % a year: when 1.5 times?', q:'A shop\'s sales grow 10 % every year. After how many years will sales be 1.5 times today\'s? (Use logs.)', biz:'Business plans set targets like "50 % bigger"; the log of the growth factor tells how many years the target needs at a given growth rate.'}),
  u1Log('db', {ratio:1000}, {id:'lgc3', tag:'Commerce', t:'Decibels: a machine 1000 times the reference', q:'A factory machine is 1000 times as intense as the reference sound I₀. Find its level in decibels: L = 10 log₁₀(I/I₀).', biz:'Noise limits for factories and diesel generators are set in decibels, a log scale; each +10 dB is 10 times the intensity.'}),
  u1Log('lb', {b:4, k:2.5}, {id:'lge1', tag:'Exam', t:'Find log₄ 32', q:'Find log₄ 32.'}),
  u1Log('pw', {b:5, n:3}, {id:'lge2', tag:'Exam', t:'If log₅ x = 3, find x', q:'If log₅ x = 3, find x.'}),
];
function lgGen(){ if (Math.random() < 0.25){ const r = pick([4, 5, 6, 8, 9, 10, 12, 15]); return u1Log('dbl', {r}, {t:`Doubling time at ${r} % a year`, q:`Money grows ${r} % a year, compounded yearly. In how many years will it double? Use logs.`}); }
  for (;;){ const b = pick([2, 3, 4, 5, 8, 9, 16, 27, 81, 10]), k = pick([-3, -2, -1, 2, 3, 4, 0.5, 1.5, 0.25, 2 / 3]), N = b ** k, [, u] = u1Root(b);
    if (!isFinite(N) || Math.abs(N - Math.round(N * 1e6) / 1e6) > 1e-9 || N > 1e6 || !Number.isInteger(Math.round(u * k * 1e9) / 1e9) && toFrac(u * k, 100) == null) continue;
    return u1Log('lb', {b, k}, {t:`Find log${subS(b)} ${fr(Math.round(N * 1e9) / 1e9)}`, q:`Find log${subS(b)} ${fr(Math.round(N * 1e9) / 1e9)}.`}); } }
RN.log = () => U1RN.log() + u1Sec('lg', 'hops of × base until you reach N', LG_ITEMS, lgGen, lgLoad, 'Press Play: the token starts at 1 (power 0) and hops; each hop multiplies by the base. The number of hops needed to land on N is the logarithm; part-hops give fractional logs.') + u1Biz([
  ['How long until it doubles?', 'At r % a year, money doubles after n = log 2 ÷ log(1 + r/100) years. The banker\'s shortcut "72 ÷ r" comes from this log.'],
  ['Average growth rate (CAGR)', 'If sales grew from ₹2 crore to ₹5 crore in 6 years, log(5/2) ÷ 6 = log(1 + r) gives the average yearly growth rate r.'],
  ['Log scales in the news', 'Stock-index charts over decades, the Richter scale and decibels all use logs, so ×10 becomes one equal step and huge ranges fit on one page.']]);

/* ---------- Log tables ---------- */
function u1Std(s){ const ds = s.replace('.', ''), pt = s.includes('.') ? s.indexOf('.') : s.length, f = ds.search(/[1-9]/), sig = ds.replace(/^0+/, '').replace(/0+$/, ''); return {ds, pt, std:f + 1, p:pt - (f + 1), m:sig[0] + (sig.length > 1 ? '.' + sig.slice(1) : '')}; }
const u1AntiParts = d => { const c = Math.floor(d.L + 1e-9), ms = String(Math.round((d.L - c) * 1e4)).padStart(4, '0'), digs = d.digs || String(Math.round(10 ** (+ms / 1e4) * 1000));
  const x = c >= 0 ? (c + 1 < 4 ? digs.slice(0, c + 1) + '.' + digs.slice(c + 1) : digs + '0'.repeat(c + 1 - 4)) : '0.' + '0'.repeat(-c - 1) + digs; return {c, ms, digs, x}; };
function tbScene(it, t){
  const G = $('#tbG'), R = $('#tbR'); if (!G || !R) return; const d = it.d;
  if (it.k === 'cm'){
    const {ds, pt, std, p, m} = u1Std(d.s), u = u1seg(t, 0.05, 0.5), cur = pt + (std - pt) * u, N = +d.s, ms = d.ms || String(charMant(N).m4).padStart(4, '0'), s4 = (N / 10 ** p).toFixed(3).replace('.', ''), v = u1seg(t, 0.55, 0.9);
    G.innerHTML = u1Cells(ds.split('').map((c, i) => ({v:c, cls:i === std - 1 ? 'hot' : i < std - 1 ? 'dim' : 'on'})), {pt:cur, cw:ds.length > 10 ? 36 : 46, h:68, aria:'decimal point moving to standard form'})
      + `<p class="note">The orange dot is the decimal point. It moves ${p > 0 ? 'LEFT' : p < 0 ? 'RIGHT' : 'nowhere'} until exactly one non-zero digit stands in front of it.</p>`;
    R.innerHTML = `<div class="stats-row"><div class="stat"><span>places moved</span><b>${Math.round(Math.abs(cur - pt))}</b></div><div class="stat acc"><span>characteristic</span><b>${u >= 1 ? p : '…'}</b></div></div>
      <ol class="steps"><li>${u >= 1 ? `${d.s} = ${m} × 10${supS(p)}` : 'Standard form…'}</li>${v > 0 ? `<li>Table: row <b>${s4.slice(0, 2)}</b>${v > 0.33 ? `, column <b>${s4[2]}</b>` : ''}${v > 0.66 ? `, mean difference <b>${s4[3]}</b>` : ''}</li>` : ''}${t >= 0.92 ? `<li class="final">log ${d.s} = <b>${barS(p, ms)}</b>${p < 0 ? ` = ${fmt(p + +ms / 1e4, 4)}` : ''}${d.ms ? ' (the book\'s table value)' : ''}</li>` : ''}</ol>`;
  } else if (it.k === 'anti'){
    const {c, ms, digs, x} = u1AntiParts(d), ds = x.replace('.', ''), fin = x.includes('.') ? x.indexOf('.') : x.length, z = c < 0 ? -c : 0, start = z + 1;
    const a = u1seg(t, 0, 0.35), u = u1seg(t, 0.4, 0.85), cur = start + (fin - start) * u;
    G.innerHTML = u1Cells(ds.split('').map((ch, i) => i < z ? {v:ch, cls:u >= 1 ? '' : 'dim'} : (i - z) / 4 < a || a >= 1 ? {v:ch, cls:'on'} : {v:'?', cls:'q'}), {pt:cur, cw:ds.length > 10 ? 36 : 46, h:68, aria:'antilog digits and decimal point'})
      + '<p class="note">The digits come from the antilog table; the characteristic decides where the point goes.</p>';
    R.innerHTML = `<ol class="steps">${d.L < 0 ? `<li>Make the mantissa positive: ${fmt(d.L, 4)} = ${barS(c, ms)}</li>` : `<li>Characteristic ${c}, mantissa .${ms}</li>`}${a > 0 ? `<li>Antilog table for .${ms} → digits <b>${digs}</b>${d.digs ? ' (the book\'s table)' : ''}</li>` : ''}${u > 0 ? `<li>${c >= 0 ? `Characteristic ${c} ⇒ point after ${c + 1} digit(s)` : `Characteristic ${barS(c, '')} ⇒ ${-c - 1} zero(s) after the point`}</li>` : ''}${t >= 0.9 ? `<li class="final">antilog = <b>${x}</b></li>` : ''}</ol>`;
  } else if (it.k === 'dig'){
    const lg = +L10(d.a).toFixed(4), v = d.n * lg, c = Math.floor(v + 1e-9), big = (BigInt(d.a) ** BigInt(d.n)).toString(), show = big.length > 24 ? big.slice(0, 22) + '……' : big, k = Math.ceil(u1seg(t, 0.35, 0.9) * show.length - 1e-9);
    G.innerHTML = u1Cells(show.split('').map((x, i) => ({v:i < k ? x : '?', cls:i < k ? 'on' : 'q'})), {cw:show.length > 14 ? 26 : 36, h:60, aria:'digits of the power appearing'});
    R.innerHTML = `<ol class="steps"><li>log ${d.a}${supS(d.n)} = ${d.n} × ${lg.toFixed(4)} = ${v.toFixed(4)}</li>${t > 0.2 ? `<li>Characteristic = ${c}</li>` : ''}${t >= 0.9 ? `<li class="final">Digits = ${c} + 1 = <b>${c + 1}</b>${big.length <= 24 ? ` (${d.a}${supS(d.n)} = ${big})` : ''}</li>` : ''}</ol>`;
  } else {   // bar form of a negative log
    const c = Math.floor(d.L + 1e-9), mant = d.L - c, ms = String(Math.round(mant * 1e4)).padStart(4, '0'), W = 600, H = 120, lo = c - 0.5, hi = 1, X = v => 30 + (v - lo) / (hi - lo) * (W - 60), Y = 74;
    const a = u1seg(t, 0, 0.35), b = u1seg(t, 0.4, 0.7), b2 = u1seg(t, 0.72, 0.95);
    let g = `<line x1="${X(lo)}" x2="${X(hi)}" y1="${Y}" y2="${Y}" style="stroke:var(--muted)"/>`;
    for (let k = c; k <= 1; k++) g += `<line x1="${X(k)}" x2="${X(k)}" y1="${Y - 5}" y2="${Y + 5}" style="stroke:var(--muted)"/><text x="${X(k)}" y="${Y + 22}" text-anchor="middle" style="font-size:13px;fill:var(--muted)">${k}</text>`;
    g += `<line x1="${X(0)}" x2="${X(d.L * a)}" y1="${Y - 34}" y2="${Y - 34}" style="stroke:var(--neg);stroke-width:3"/><text x="${X(d.L * a)}" y="${Y - 42}" text-anchor="middle" style="font-size:13px;fill:var(--neg)">${fmt(d.L * a, 4)}</text>`;
    if (b > 0) g += `<line x1="${X(0)}" x2="${X(c * b)}" y1="${Y - 12}" y2="${Y - 12}" style="stroke:var(--a1);stroke-width:4"/>`;
    if (b2 > 0) g += `<line x1="${X(c)}" x2="${X(c + mant * b2)}" y1="${Y - 20}" y2="${Y - 20}" style="stroke:var(--pos);stroke-width:4"/>`;
    G.innerHTML = `<svg class="u1svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="negative log split into a negative whole number and a positive mantissa">${g}</svg><p class="note">Red: the negative log. Orange: jump back to the whole number ${c}. Green: step forward by the positive mantissa.</p>`;
    R.innerHTML = `<ol class="steps"><li>${fmt(d.L, 4)} lies between ${c} and ${c + 1}</li>${b > 0 ? `<li>Go back to ${c}: characteristic ${barS(c, '')}</li>` : ''}${b2 > 0 ? `<li>Then forward by 0.${ms}: the mantissa, always positive</li>` : ''}${t >= 0.95 ? `<li class="final">${fmt(d.L, 4)} = <b>${barS(c, ms)}</b></li>` : ''}</ol>`;
  }
}
const tbLoad = it => { const d = it.d; if (it.k === 'cm') u1Set('#tN', d.s); else if (it.k === 'dig'){ u1Set('#dA', d.a); u1Set('#dN', d.n); } else u1Set('#tL', d.L); playLoop('tb', 4, t => tbScene(it, t), 1); };
function u1Tab(k, d, o = {}){
  let steps;
  if (k === 'cm') steps = T1.cm({N:+d.s}).steps;
  else if (k === 'dig') steps = T1.digits(d).steps;
  else if (k === 'anti'){ const {c, ms, digs, x} = u1AntiParts(d);
    steps = [d.L < 0 ? `Make the mantissa positive: ${fmt(d.L, 4)} = ${c} + 0.${ms} = ${barS(c, ms)}` : `Characteristic ${c}, mantissa .${ms}`, `Antilog table for .${ms} gives the digits ${digs}`, c >= 0 ? `Characteristic ${c} ⇒ put the point after ${c + 1} digit(s)` : `Characteristic ${barS(c, '')} ⇒ write ${-c - 1} zero(s) after the point, then the digits`, ...(o.extra || []), `Answer: <b>${x}</b>`]; }
  else { const c = Math.floor(d.L + 1e-9), ms = String(Math.round((d.L - c) * 1e4)).padStart(4, '0'); steps = [`${fmt(d.L, 4)} lies between ${c} and ${c + 1}: add and subtract ${-c}`, `${fmt(d.L, 4)} = ${c} + ${fmt(d.L - c, 4)}`, `The characteristic ${c} is written with a bar over the digit: ${barS(c, '')}`, `Answer: <b>${barS(c, ms)}</b> (mantissa .${ms})`]; }
  return {id:o.id, t:o.t, tag:o.tag || 'New', q:o.q, steps, k, d, biz:o.biz};
}
const TB_D = {t1:['cm', {s:'0.00035'}], t2:['cm', {s:'384.76'}], t3:['dig', {a:2, n:32}], t4:['dig', {a:3, n:20}], t5:['bar', {L:-1.2572}], t6:['cm', {s:'1297', ms:'1130'}], t7:['cm', {s:'0.056'}], t8:['anti', {L:-2.0258}], t9:['anti', {L:2.3010}], t10:['anti', {L:1.2525, digs:'1788'}]};
const TB_ITEMS = [
  ...Object.keys(TB_D).map(id => u1FromEx(id, TB_D[id][0], TB_D[id][1])),
  u1Tab('cm', {s:'4500000'}, {id:'tbc1', tag:'Commerce', t:'Turnover ₹45,00,000: characteristic', q:'A firm\'s turnover is ₹45,00,000. Find the characteristic of log 4500000.', biz:'The characteristic is (number of digits − 1): a quick check that a big figure in a report has the right number of zeros.'}),
  u1Tab('dig', {a:2, n:64}, {id:'tbc2', tag:'Commerce', t:'A 64-bit counter: how many digits?', q:'Bank servers count transactions with 64-bit counters, which go up to about 2⁶⁴. How many digits does 2⁶⁴ have? (log 2 = 0.3010)', biz:'Banks and stock exchanges must be sure a counter never runs out; one log shows that 2⁶⁴ is a 20-digit number.'}),
  u1Tab('anti', {L:0.4240}, {id:'tbc3', tag:'Commerce', t:'₹1 at 5 % for 20 years by log tables', q:'Before calculators, a clerk found 1.05²⁰ with log tables: log 1.05 = 0.0212, so log 1.05²⁰ = 20 × 0.0212 = 0.4240. Find antilog 0.4240.', biz:'Bank clerks used log tables for compound interest for a century: one multiplication of a log replaced twenty multiplications. ₹1 grows to about ₹2.65.', extra:['(A calculator gives 1.05²⁰ = 2.6533; 4-figure logs give 2.655.)']}),
  u1Tab('cm', {s:'0.0072'}, {id:'tbe1', tag:'Exam', t:'Characteristic of log 0.0072', q:'MCQ: the characteristic of log 0.0072 is (a) −2 (b) −3 (c) 3 (d) −4'}),
  u1Tab('dig', {a:5, n:25}, {id:'tbe2', tag:'Exam', t:'Digits in 5²⁵', q:'How many digits does 5²⁵ have? (log 5 = 0.6990)'}),
  u1Tab('bar', {L:-3.6}, {id:'tbe3', tag:'Exam', t:'Write −3.6 in bar form', q:'Write −3.6 with a positive mantissa (bar form).'}),
];
function tbGen(){ const r = Math.random();
  if (r < 0.45){ const N = +(rnd(1001, 9999) * 10 ** rnd(-5, 3) / 1000).toPrecision(4), s = String(N); if (/e/i.test(s)) return tbGen(); return u1Tab('cm', {s}, {t:`Characteristic of log ${s}`, q:`Find the characteristic of log ${s}.`}); }
  if (r < 0.75){ for (;;){ const a = pick([2, 3, 5, 7]), n = rnd(10, 60), v = n * +L10(a).toFixed(4), e = n * L10(a); if (Math.floor(v + 1e-9) !== Math.floor(e) || Math.abs(v - Math.round(v)) < 0.01) continue; return u1Tab('dig', {a, n}, {t:`Digits in ${a}${supS(n)}`, q:`How many digits does ${a}${supS(n)} have? (log ${a} = ${L10(a).toFixed(4)})`}); } }
  for (;;){ const L = rnd(-30000, 39999) / 10000, c = Math.floor(L + 1e-9), ms = Math.round((L - c) * 1e4); if (ms < 50 || ms > 9950 || Math.abs(L) < 0.05) continue;
    if (L < 0 && Math.random() < 0.4) return u1Tab('bar', {L}, {t:`Bar form of ${fmt(L, 4)}`, q:`Write ${fmt(L, 4)} with a positive mantissa (bar form).`});
    return u1Tab('anti', {L}, {t:`Antilog ${fmt(L, 4)}`, q:`Find antilog ${fmt(L, 4)}${L < 0 ? ' (make the mantissa positive first)' : ''}.`}); } }
RN.tab = () => U1RN.tab() + u1Sec('tb', 'the decimal point hops, then the table', TB_ITEMS, tbGen, tbLoad, 'Press Play: the orange decimal point hops to standard form (the number of hops is the characteristic), then the table row, column and mean difference light up to give the mantissa. Antilogs run the same film backwards.') + u1Biz([
  ['Interest before calculators', 'Bank clerks found (1.05)²⁰ by multiplying one log by 20 (20 × 0.0212) and taking one antilog. That is why log tables were printed for every office.'],
  ['Sanity-check big figures', 'The characteristic of a number is its digit count minus 1. ₹45,00,000 must have characteristic 6; a typo with an extra zero shows up at once.'],
  ['Huge counts', 'How many 12-character codes can a system issue? 36¹² is far beyond a calculator screen, but 12 × log 36 = 18.68 tells you it has 19 digits.']]);

/* ---------- Bhartiya numeration ---------- */
const U1SYS = {ary:'Āryabhaṭa', ktp:'Kaṭapayādi', tam:'Tamil svara'};
function bwScene(it, t){
  const G = $('#bwG'), R = $('#bwR'); if (!G || !R) return; const {w, s} = it.d;
  const r = s === 'ary' ? aryabhata(w) : s === 'ktp' ? katapayadi(w) : tamil(w), parts = s === 'ary' ? r.parts : r.digs, n = parts.length;
  const u = u1seg(t, 0.03, s === 'ary' ? 0.85 : 0.6), k = Math.min(n, Math.floor(u * n + 1e-9)), cw = 104, W = Math.max(n * cw + 20, 280), H = s === 'ary' ? 128 : 146, x0 = (W - n * cw) / 2;
  let g = '';
  parts.forEach((p, i) => { const x = x0 + i * cw + 6, on = i < k, hot = i === k - 1 && t < 1, cx = x + (cw - 12) / 2;
    g += `<rect x="${x}" y="10" width="${cw - 12}" height="40" rx="9" style="fill:${hot ? 'var(--hl)' : on ? 'color-mix(in srgb,var(--a3) 14%,var(--paper))' : 'var(--paper)'};stroke:${hot ? 'var(--a1)' : 'var(--muted)'}"/><text x="${cx}" y="36" text-anchor="middle" style="font-size:16px;font-weight:600;fill:var(--ink)">${p.txt}</text>`;
    if (on) g += s === 'ary' ? `<text x="${cx}" y="70" text-anchor="middle" style="font-size:12px;fill:var(--muted)">${p.cs.map(c => ARY_C[c]).join('+') || '0'} × ${pow10S(p.vv)}</text><text x="${cx}" y="90" text-anchor="middle" style="font-size:13px;fill:var(--accent);font-weight:600">${fmt(p.val, 0)}</text>`
      : `<text x="${cx}" y="76" text-anchor="middle" style="font-size:22px;fill:var(--accent);font-weight:700">${p.d}</text>`; });
  if (s !== 'ary'){ const v = u1seg(t, 0.65, 0.95);
    if (t >= 0.62){ g += `<text x="${x0 + 6}" y="104" style="font-size:12px;fill:var(--muted)">read right → left:</text>`;
      parts.forEach((p, i) => { const from = x0 + i * cw + cw / 2, to = x0 + (n - 1 - i) * cw + cw / 2; g += `<text x="${from + (to - from) * v}" y="132" text-anchor="middle" style="font-size:24px;fill:var(--a1);font-weight:700">${p.d}</text>`; }); } }
  else if (k) g += `<text x="${W / 2}" y="118" text-anchor="middle" style="font-size:14px;fill:var(--ink)">sum so far = ${fmt(parts.slice(0, k).reduce((a, p) => a + p.val, 0), 0)}</text>`;
  G.innerHTML = `<div class="atw"><svg class="u1svg" viewBox="0 0 ${W} ${H}" style="max-width:${W}px" role="img" aria-label="syllables decoded one by one">${g}</svg></div>`;
  R.innerHTML = `<div class="lbl">${U1SYS[s]}</div><p class="note">${s === 'ary' ? 'Consonant values (k = 1 … m = 25, y = 30 … h = 100) are multiplied by the vowel\'s power of 100, and the syllable values are ADDED.' : s === 'ktp' ? 'Each syllable gives the digit of the consonant just before its vowel; the digits are then read RIGHT to LEFT.' : 'Only the vowels count (a 1, ā 2, i 3, ī 4, u 5 …); the digits are read RIGHT to LEFT.'}</p>${t >= 0.95 ? `<p style="font-size:18px">${w} = <b>${s === 'ary' ? fmt(r.total, 0) : String(+r.num)}</b></p>` : ''}`;
}
const bwLoad = it => { u1Set('#wW', it.d.w); playLoop('bw', 2 + 0.8 * syllables(it.d.w).length, t => bwScene(it, t), 1); };
const u1Bh = (s, w, o = {}) => ({id:o.id, t:o.t || `${U1SYS[s]} value of ${w}`, tag:o.tag || 'New', q:o.q || `Find the ${U1SYS[s]} value of <i>${w}</i>.`, steps:T1[s]({w}).steps, k:s, d:{w, s}, biz:o.biz});
const u1Sys = e => e.tpl === T1.ary ? 'ary' : e.tpl === T1.ktp ? 'ktp' : 'tam';
const BW_ITEMS = [
  ...EX1.filter(e => e.topic === 'bh').map(e => u1FromEx(e.id, u1Sys(e), {w:e.p.w, s:u1Sys(e)})),
  u1Bh('ktp', 'bhāratam', {id:'bwc1', tag:'Commerce', t:'A shop\'s secret price code: bhāratam', q:'Some traditional shops wrote the cost price on a tag as a code word so that customers could not read it. A tag says <i>bhāratam</i> in Kaṭapayādi. What is the cost price in ₹?', biz:'Shopkeepers in many countries used code words for cost prices, so the salesperson knew the margin while the customer saw only letters. Kaṭapayādi works exactly like such a price code.'}),
  u1Bh('ktp', 'gaja', {id:'bwc2', tag:'Commerce', t:'Locker code remembered as gaja', q:'A cashier remembers the two-digit locker code by the Kaṭapayādi word <i>gaja</i>. What is the code?', biz:'Words are easier to remember than digits. Kaṭapayādi was an ancient memory aid, the same idea as turning a phone number or PIN into a word.'}),
  u1Bh('ary', 'ravi', {id:'bwe1', tag:'Exam', t:'Āryabhaṭa value of ravi'}),
  u1Bh('ktp', 'vidyā', {id:'bwe2', tag:'Exam', t:'Kaṭapayādi value of vidyā'}),
];
const BW_POOL = ['vyakti', 'guṇa', 'khyughṛ', 'mukti', 'kṛṣṇā', 'khi', 'gaṇita', 'rāma', 'parahitam', 'gaja', 'ravi', 'vidyā', 'sūrya', 'bhāratam', 'jyeṣṭha', 'dhana'];
const bwGen = () => { for (;;){ const w = pick(BW_POOL), s = pick(['ary', 'ktp', 'tam']); if ((s === 'ktp' && w === 'dhana') || (s === 'tam' && /ṛ/.test(w))) continue; return u1Bh(s, w); } };
RN.bh = () => U1RN.bh() + u1Sec('bw', 'syllables light up one by one', BW_ITEMS, bwGen, bwLoad, 'Press Play: each syllable lights up with its value. Āryabhaṭa adds the syllable values; Kaṭapayādi and Tamil svara write one digit per syllable, then the digits fly into reverse order.') + u1Biz([
  ['Place value made accounts possible', 'Place value with zero lets a trader add a column of figures digit by digit. The Indian bahi-khata ledgers and today\'s double-entry books both depend on it.'],
  ['Lakh and crore', 'The Indian way of grouping digits (2,35,40,000) comes from this tradition. Indian balance sheets still report figures in lakhs and crores.'],
  ['Price codes and memory aids', 'Kaṭapayādi turned numbers into words that are easy to remember. Shops have used similar code words to write cost prices on tags that only the staff can read.']]);
