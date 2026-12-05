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
