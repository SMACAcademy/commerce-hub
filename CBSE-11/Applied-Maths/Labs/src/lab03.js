/* ================= Chapter 3 · Mathematical Logic (Logical Reasoning) ================= */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const pos = ch => ABC.indexOf(ch.toUpperCase()) + 1;
const nrm = s => String(s).toLowerCase().replace(/[^a-z0-9&?#%*\/.]/g, '');
const chkWord = list => v => { let n = String(v).toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim(); if (!n) return 'blank'; n = n.replace(/^(he is |she is |is |the |his |her |a |an )+/, '').replace(/^(maternal|paternal) /, '').replace(/[^a-z]/g, ''); return list.some(a => a.toLowerCase().replace(/[^a-z]/g, '') === n) ? 'ok' : 'no'; };
const chkStr = (t, cs = false) => v => { const a = String(v).replace(/\s/g, ''), b = t.replace(/\s/g, ''); if (!a) return 'blank'; return (cs ? a === b : a.toLowerCase() === b.toLowerCase()) ? 'ok' : 'no'; };
const SYLL = ['A', 'B', 'C', 'D', 'E'], SYLT = ['only I follows', 'only II follows', 'either I or II follows', 'neither follows', 'both follow'];
const chkSyl = k => v => { const s = String(v).toLowerCase().replace(/[^a-z]/g, ''); if (!s) return 'blank';
  const m = {a:0, onlyi:0, onlyifollows:0, b:1, onlyii:1, onlyiifollows:1, c:2, either:2, eitheriorii:2, eitherioriifollows:2, d:3, neither:3, neitherfollows:3, none:3, e:4, both:4, bothfollow:4, bothfollows:4}[s];
  return m === k ? 'ok' : 'no'; };
const chkYN = yes => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; return (/^(y|yes|true|follows)/.test(s) && !/not|no/.test(s)) === yes ? 'ok' : 'no'; };

/* ---------- syllogism engine: terms 0, 1, 2 → bits 1, 2, 4; a model = set of inhabited regions 1..7 ---------- */
const MODELS = []; for (let m = 0; m < 128; m++){ const inh = r => (m >> (r - 1)) & 1; if ([1, 2, 4].every(b => [1, 2, 3, 4, 5, 6, 7].some(r => (r & b) && inh(r)))) MODELS.push(m); }
const hasR = (m, f) => [1, 2, 3, 4, 5, 6, 7].some(r => ((m >> (r - 1)) & 1) && f(r));
function truth(m, st){ const S = 1 << st.s, P = 1 << st.p;
  switch (st.q){ case 'all': case 'canAll': return !hasR(m, r => (r & S) && !(r & P)); case 'no': return !hasR(m, r => (r & S) && (r & P)); case 'some': case 'canSome': return hasR(m, r => (r & S) && (r & P)); case 'somenot': return hasR(m, r => (r & S) && !(r & P)); } }
const isPoss = st => st.q.startsWith('can');
function sylSolve(prem, concl){ const ms = MODELS.filter(m => prem.every(p => truth(m, p)));
  const res = concl.map(c => { const t = ms.map(m => truth(m, c)); return {follows:isPoss(c) ? t.some(Boolean) : t.every(Boolean), counter:isPoss(c) ? null : ms[t.indexOf(false)], example:ms[t.indexOf(true)], always:t.every(Boolean), never:!t.some(Boolean)}; });
  let ans; const [a, b] = res; if (a.follows && b.follows) ans = 4; else if (a.follows) ans = 0; else if (b.follows) ans = 1;
  else if (concl.every(c => !isPoss(c)) && ms.every(m => truth(m, concl[0]) !== truth(m, concl[1]))) ans = 2; else ans = 3;
  return {ms, res, ans}; }
const stTxt = (st, T) => ({all:`All ${T[st.s]} are ${T[st.p]}`, no:`No ${T[st.s]} are ${T[st.p]}`, some:`Some ${T[st.s]} are ${T[st.p]}`, somenot:`Some ${T[st.s]} are not ${T[st.p]}`, canSome:`Some ${T[st.s]} can be ${T[st.p]}`, canAll:`All ${T[st.s]} can be ${T[st.p]}`})[st.q];
/* Venn geometry (term 0 left, term 2 right, term 1 = middle at the bottom) */
const VC = [[100, 82], [150, 160], [200, 82]], VR = 64, VPOS = {};
(() => { const acc = {}; for (let x = 20; x < 290; x += 3) for (let y = 10; y < 240; y += 3){ let r = 0; VC.forEach(([cx, cy], i) => { if ((x - cx) ** 2 + (y - cy) ** 2 < VR * VR) r |= 1 << i; }); if (r){ (acc[r] = acc[r] || [0, 0, 0]); acc[r][0] += x; acc[r][1] += y; acc[r][2]++; } } for (const r in acc) VPOS[r] = [acc[r][0] / acc[r][2], acc[r][1] / acc[r][2]]; })();
function sylSVG(T, mark, title){ // mark(r) → 'empty' | 'yes' | 'maybe'
  let g = `<defs>${VC.map(([cx, cy], i) => `<clipPath id="vc${i}"><circle cx="${cx}" cy="${cy}" r="${VR}"/></clipPath>`).join('')}</defs>`;
  for (let r = 1; r <= 7; r++){ if (mark(r) !== 'empty') continue; let shape = `<rect x="0" y="0" width="300" height="240" style="fill:var(--line)"/>`; [0, 1, 2].forEach(i => { if (r & (1 << i)) shape = `<g clip-path="url(#vc${i})">${shape}</g>`; });
    const outs = [0, 1, 2].filter(i => !(r & (1 << i))); g += `<mask id="mk${r}${title.length}"><rect width="300" height="240" fill="#fff"/>${outs.map(i => `<circle cx="${VC[i][0]}" cy="${VC[i][1]}" r="${VR}" fill="#000"/>`).join('')}</mask><g mask="url(#mk${r}${title.length})">${shape}</g>`; }
  const col = ['var(--accent)', 'var(--a2)', 'var(--a1)'];
  g += VC.map(([cx, cy], i) => `<circle cx="${cx}" cy="${cy}" r="${VR}" style="fill:none;stroke:${col[i]};stroke-width:2.2"/>`).join('');
  g += [[100, 12, 0], [150, 236, 1], [200, 12, 2]].map(([x, y, i]) => `<text x="${x}" y="${y}" text-anchor="middle" style="fill:${col[i]};font-size:13px;font-weight:600">${T[i]}</text>`).join('');
  for (let r = 1; r <= 7; r++){ const [x, y] = VPOS[r], k = mark(r); if (k === 'yes') g += `<text x="${x}" y="${y + 6}" text-anchor="middle" style="font-size:18px;fill:var(--ink);font-weight:700">×</text>`; else if (k === 'maybe') g += `<text x="${x}" y="${y + 5}" text-anchor="middle" style="font-size:13px;fill:var(--muted)">?</text>`; }
  return `<figure style="margin:0;text-align:center"><svg viewBox="0 0 300 244" width="240" height="195" role="img" aria-label="${title}">${g}</svg><figcaption class="note">${title}</figcaption></figure>`;
}
const summaryMark = ms => r => { const inh = ms.map(m => (m >> (r - 1)) & 1); return inh.every(x => !x) ? 'empty' : inh.every(Boolean) ? 'yes' : 'maybe'; };
const modelMark = m => r => ((m >> (r - 1)) & 1) ? 'yes' : 'empty';

/* ---------- blood relation composer ---------- */
const RSTEP = {father:['parent', 'M'], mother:['parent', 'F'], son:['child', 'M'], daughter:['child', 'F'], brother:['sib', 'M'], sister:['sib', 'F'], husband:['spouse', 'M'], wife:['spouse', 'F']};
const RNAME = {'0,0,0,0':['yourself', 'yourself'], '1,0,0,0':['father', 'mother'], '2,0,0,0':['grandfather', 'grandmother'], '3,0,0,0':['great-grandfather', 'great-grandmother'], '0,1,0,0':['son', 'daughter'], '0,2,0,0':['grandson', 'granddaughter'], '0,3,0,0':['great-grandson', 'great-granddaughter'],
  '1,1,0,0':['brother', 'sister'], '2,1,0,0':['uncle', 'aunt'], '3,1,0,0':['grand-uncle', 'grand-aunt'], '2,2,0,0':['cousin', 'cousin'], '1,2,0,0':['nephew', 'niece'], '1,3,0,0':['grand-nephew', 'grand-niece'],
  '1,1,0,1':['brother-in-law', 'sister-in-law'], '0,1,0,1':['son-in-law', 'daughter-in-law'], '2,1,0,1':['uncle (by marriage)', 'aunt (by marriage)'], '0,2,0,1':['grandson-in-law', 'granddaughter-in-law'],
  '0,0,1,0':['husband', 'wife'], '1,0,1,0':['father-in-law', 'mother-in-law'], '1,1,1,0':['brother-in-law', 'sister-in-law'], '2,0,1,0':['grandfather-in-law', 'grandmother-in-law'], '0,1,1,0':['son', 'daughter'], '1,2,1,0':['nephew', 'niece']};
function relCompose(words){
  let u = 0, d = 0, spS = false, spE = false, side = null, prev = null, maybeSelf = false; const trail = [];
  for (const w of words){ const [t] = RSTEP[w];
    if (t === 'spouse'){ if (!u && !d && !spS) spS = true; else if (u && !d){ /* a parent's spouse is the other parent */ } else if (!spE) spE = true; else return null; }
    else if (t === 'parent'){ if (spE) return null; if (d > 0){ d--; } else u++; if (u === 1 && !d && !side && !spS) side = w === 'mother' ? 'maternal' : 'paternal'; }
    else if (t === 'child'){ d++; spE = false; if (prev === 'parent' && u === d) maybeSelf = true; }
    else { if (spE) return null; if (d === 0){ u++; d = 1; } }
    prev = t; trail.push([w, u - d]); }
  const g = RSTEP[words[words.length - 1]][1], key = `${u},${d},${spS ? 1 : 0},${spE ? 1 : 0}`, nm = RNAME[key];
  if (!nm) return null; let name = nm[g === 'M' ? 0 : 1]; if (side && /uncle|aunt|grandfather|grandmother/.test(name) && !spS && !/law|marriage/.test(name)) name = `${side} ${name}`;
  return {name, gender:g, maybeSelf, trail, key};
}
function relTreeSVG(words, who = 'You'){ const r = relCompose(words); const pts = [[who, 0]].concat(words.map((w, i) => [w, r ? r.trail[i][1] : 0])); const W = Math.max(260, 100 * pts.length), lv = pts.map(p => p[1]), top = Math.max(...lv), bot = Math.min(...lv), Y = l => 30 + (top - l) * 56, H = 60 + (top - bot) * 56;
  let g = '', ln = ''; pts.forEach((p, i) => { const x = 50 + i * 95, y = Y(p[1]); if (i){ const px = 50 + (i - 1) * 95, py = Y(pts[i - 1][1]); ln += `<line x1="${px}" y1="${py}" x2="${x}" y2="${y}" style="stroke:var(--muted);stroke-width:1.5;${RSTEP[p[0]][0] === 'spouse' ? 'stroke-dasharray:4 3' : ''}"/>`; }
    const f = i && RSTEP[p[0]][1] === 'F'; g += f ? `<circle cx="${x}" cy="${y}" r="16" style="fill:var(--paper);stroke:var(--a1);stroke-width:2"/>` : `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" rx="3" style="fill:var(--paper);stroke:${i ? 'var(--accent)' : 'var(--ink)'};stroke-width:2"/>`;
    g += `<text x="${x}" y="${y + 30}" text-anchor="middle" style="font-size:11.5px;fill:var(--ink)">${i ? p[0] : who}</text>`; });
  for (let l = top; l >= bot; l--) g += `<text x="4" y="${Y(l) + 4}" style="font-size:10px;fill:var(--muted)">${l > 0 ? '+' + l : l}</text>`;
  return `<svg viewBox="0 0 ${W} ${H + 10}" width="${W}" height="${H + 10}" style="max-width:100%" role="img" aria-label="generation chart">${ln}${g}</svg><p class="note">□ male · ○ female · height = generation (+1 = one generation up) · dashed = marriage</p>`; }

/* ---------- coding rules ---------- */
const shiftW = (w, k) => w.split('').map(c => ABC[(pos(c) - 1 + k + 260) % 26]).join('');
const CRULES = [
  ...[1, 2, 3, -1, -2, -3, 4, 5].map(k => ({id:`shift${k}`, name:`each letter ${k > 0 ? '+' : '−'}${Math.abs(k)}`, f:w => shiftW(w, k)})),
  {id:'opp', name:'opposite letter (27 − position)', f:w => w.split('').map(c => ABC[26 - pos(c)]).join('')},
  {id:'rev', name:'word written backwards', f:w => w.split('').reverse().join('')},
  {id:'sort', name:'letters in alphabetical order', f:w => w.split('').sort().join('')},
  {id:'revshift1', name:'backwards, then each letter +1', f:w => shiftW(w.split('').reverse().join(''), 1)},
  {id:'alt', name:'+1, −1 alternately', f:w => w.split('').map((c, i) => ABC[(pos(c) - 1 + (i % 2 ? -1 : 1) + 26) % 26]).join('')},
  {id:'posn', name:'positions (A = 1)', f:w => w.split('').map(pos).join('')},
  {id:'rposn', name:'reverse positions (A = 26)', f:w => w.split('').map(c => 27 - pos(c)).join('')},
  {id:'sum', name:'sum of positions', f:w => String(w.split('').reduce((a, c) => a + pos(c), 0))},
  {id:'rsum', name:'sum of reverse positions', f:w => String(w.split('').reduce((a, c) => a + 27 - pos(c), 0))},
  {id:'half', name:'sum of positions ÷ 2', f:w => String(w.split('').reduce((a, c) => a + pos(c), 0) / 2)},
  {id:'len', name:'sum of positions × number of letters', f:w => String(w.split('').reduce((a, c) => a + pos(c), 0) * w.length)},
];
const cleanW = s => String(s).toUpperCase().replace(/[^A-Z]/g, '');
function sentenceSolve(lines){ // lines: [{codes:[], words:[]}]
  const words = [...new Set(lines.flatMap(l => l.words))], cand = {};
  words.forEach(w => { let s = null; lines.forEach(l => { if (l.words.includes(w)) s = s ? s.filter(c => l.codes.includes(c)) : l.codes.slice(); }); const not = new Set(lines.filter(l => !l.words.includes(w)).flatMap(l => l.codes)); cand[w] = s.filter(c => !not.has(c)); });
  let changed = true; while (changed){ changed = false; words.forEach(w => { if (cand[w].length === 1){ const c = cand[w][0]; words.forEach(o => { if (o !== w && cand[o].includes(c) && cand[o].length > 1){ cand[o] = cand[o].filter(x => x !== c); changed = true; } }); } }); }
  return {words, cand}; }
function parseSentences(txt){ return txt.split('\n').map(l => l.split('=')).filter(p => p.length === 2).map(([a, b]) => ({codes:a.trim().split(/\s+/).map(x => x.toLowerCase()), words:b.trim().split(/\s+/).map(x => x.toLowerCase())})); }

/* ---------- odd-man-out property engine ---------- */
const isPrime = n => { if (n < 2 || n % 1) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
const dsum = n => String(Math.abs(n)).split('').reduce((a, c) => a + +c, 0);
const NUMF = [['even', n => n % 2 === 0], ['prime', isPrime], ['perfect square', n => Number.isInteger(Math.sqrt(n))], ['perfect cube', n => Number.isInteger(Math.round(Math.cbrt(n))) && Math.round(Math.cbrt(n)) ** 3 === n], ['÷ 3', n => n % 3 === 0], ['÷ 4', n => n % 4 === 0], ['÷ 5', n => n % 5 === 0], ['÷ 7', n => n % 7 === 0], ['÷ 9', n => n % 9 === 0], ['÷ 11', n => n % 11 === 0], ['digit sum', dsum], ['number of digits', n => String(n).length]];
const PAIRF = [['2nd ÷ 1st', ([a, b]) => fr(b / a)], ['2nd − 1st', ([a, b]) => b - a], ['both even', ([a, b]) => a % 2 === 0 && b % 2 === 0], ['sum', ([a, b]) => a + b]];
const LETF = [['has a vowel', s => /[AEIOU]/.test(s)], ['ends are opposite letters (sum 27)', s => s.split('').every((c, i) => pos(c) + pos(s[s.length - 1 - i]) === 27)], ['gaps between letters', s => s.split('').slice(1).map((c, i) => pos(c) - pos(s[i])).join(',')], ['in alphabetical order', s => s === s.split('').sort().join('')], ['sum of positions', s => s.split('').reduce((a, c) => a + pos(c), 0)]];
function oddAnalyse(items, kind){ const F = kind === 'num' ? NUMF : kind === 'pair' ? PAIRF : LETF, parsed = items.map(it => kind === 'num' ? +it : kind === 'pair' ? it.split(/[-–:]/).map(Number) : cleanW(it));
  return F.map(([name, f]) => { const vals = parsed.map(p => f(p)), cnt = {}; vals.forEach(v => cnt[v] = (cnt[v] || 0) + 1); const keys = Object.keys(cnt); const odd = keys.length === 2 && Object.values(cnt).includes(1) && items.length > 2 ? vals.findIndex(v => cnt[v] === 1) : -1; const sym = name === 'even' || typeof vals[0] !== 'boolean'; const strong = odd >= 0 && (sym || vals[odd] === false); return {name, vals, odd, rank:odd < 0 ? 9 : !sym && strong ? 0 : name === 'even' ? 0 : typeof vals[0] !== 'boolean' ? 1 : 2}; }); }

/* ---------- templates ---------- */
const T3 = {
  custom(o){ return o; },
  syl({T, prem, concl}){ const r = sylSolve(prem, concl), names = ['I', 'II'];
    const definite = []; [[0, 2], [2, 0]].forEach(([s, p]) => ['all', 'no', 'some', 'somenot'].forEach(q => { const st = {q, s, p}; if (r.ms.every(m => truth(m, st))) definite.push(stTxt(st, T)); }));
    return {given:prem.map((p, i) => `Statement ${i + 1}: ${stTxt(p, T)}`).concat(concl.map((c, i) => `Conclusion ${names[i]}: ${stTxt(c, T)}`)), find:'A only I · B only II · C either · D neither · E both', ph:'A–E or "only I"',
      steps:[`Draw both statements on one Venn diagram (treat them as true, ignore real-world facts). Shaded = must be empty, × = must have members, ? = may or may not:<div style="display:flex;justify-content:center">${sylSVG(T, summaryMark(r.ms), 'every diagram allowed by the statements')}</div>`,
        `Definite links between ${T[0]} and ${T[2]}: ${definite.length ? definite.join('; ') : '<b>none</b> (no definite conclusion)'}`]
        .concat(concl.map((c, i) => `Conclusion ${names[i]} (${stTxt(c, T)}): ${isPoss(c) ? (r.res[i].follows ? 'it is possible in at least one diagram ⇒ <b>follows</b>' : 'impossible in every diagram ⇒ does not follow') : r.res[i].always ? 'true in EVERY diagram ⇒ <b>follows</b>' : r.res[i].never ? 'false in every diagram ⇒ does not follow' : 'true in some diagrams, false in others ⇒ does not follow'}`))
        .concat(r.ans === 2 ? ['Neither follows alone, but in every diagram exactly one of them is true (a complementary pair) ⇒ <b>either I or II</b>'] : [])
        .concat([`Answer: <b>${SYLL[r.ans]}: ${SYLT[r.ans]}</b>`]),
      ans:NaN, check:chkSyl(r.ans), ansText:`${SYLL[r.ans]} (${SYLT[r.ans]})`}; },
  rel({who, words, other}){ const r = relCompose(words);
    return {given:[`${other} is ${who}'s ${words.join('\'s ')}`], find:`how ${other} is related to ${who}`, ph:'e.g. uncle',
      steps:[`Start from ${who} (the speaker, "my") and move one relation at a time:`, relTreeSVG(words, who), ...words.map((w, i) => `${i ? 'their' : `${who}'s`} ${w} → generation ${r.trail[i][1] > 0 ? '+' : ''}${r.trail[i][1]}`), `Answer: ${other} is ${who}'s <b>${r.name}</b>`],
      ans:NaN, check:chkWord([r.name.replace(/^(maternal|paternal) /, ''), r.name.replace(/^(maternal|paternal) /, '').replace(/ \(.*\)/, '')]), ansText:r.name}; },
  code({rule, w1, c1, w2}){ const R = CRULES.find(x => x.id === rule), out = R.f(w2);
    return {given:[`${w1} → ${c1}`], find:`code for ${w2}`, ph:'code', steps:[`Compare letter by letter: ${w1.split('').map((c, i) => `${c}(${pos(c)})`).join(' ')} → ${c1}`, `Rule: <b>${R.name}</b> (check it on every letter)`, `Apply to ${w2}: ${w2.split('').map(c => `${c}(${pos(c)})`).join(' ')}`, `Answer: <b>${out}</b>`], ans:NaN, check:chkStr(out), ansText:out}; },
};

/* ---------- examples ---------- */
const S = (q, s, p) => ({q, s, p});
const EX3 = [
 {id:'o1', topic:'odd', src:'Book Type 1', q:'Which word is different? Mango, Apple, Potato, Cherry, Blackberry.', tpl:T3.custom, p:{given:['5 words'], find:'odd one', ph:'word', ans:NaN, check:chkWord(['potato']), ansText:'Potato', steps:['Guess a common property: fruit', 'Mango, Apple, Cherry, Blackberry are fruits', 'Answer: <b>Potato</b> (a vegetable)']}},
 {id:'o2', topic:'odd', src:'Book Type 2', q:'Choose the different pair: Cow–Buffalo, Cock–Hen, Horse–Mare, Dog–Bitch, Peacock–Peahen.', tpl:T3.custom, p:{given:['5 pairs'], find:'odd pair', ph:'e.g. Cock–Hen', ans:NaN, check:v => /cow|buffalo/i.test(v) ? 'ok' : (String(v).trim() ? 'no' : 'blank'), ansText:'Cow–Buffalo', steps:['Test the relation inside each pair', 'Cock–Hen, Horse–Mare, Dog–Bitch, Peacock–Peahen: male → female of the same animal', 'Answer: <b>Cow–Buffalo</b> (two different animals)']}},
 {id:'o3', topic:'odd', src:'Book', q:'Odd one out: 3, 5, 11, 14, 17, 21.', tpl:T3.custom, p:{given:['6 numbers'], find:'odd one', ans:14, ansText:'14', steps:['Prime? 21 is not prime, and 14 is not either: 2 fail ⇒ wrong property', 'Odd numbers? All except 14', 'Answer: <b>14</b>']}},
 {id:'o4', topic:'odd', src:'Book', q:'Odd one out: Insurance, Provident Fund, Salary, Shares.', tpl:T3.custom, p:{given:['4 words'], find:'odd one', ph:'word', ans:NaN, check:chkWord(['salary']), ansText:'Salary', steps:['Insurance, PF, shares: savings / investments', 'Salary: income', 'Answer: <b>Salary</b>']}},
 {id:'o5', topic:'odd', src:'Book', q:'Odd one out: 5720, 6710, 2640, 4270.', tpl:T3.custom, p:{given:['4 numbers'], find:'odd one', ans:4270, ansText:'4270', steps:['All even, all ÷ 10 ⇒ no help', 'Test ÷ 11: 5720 = 11 × 520, 6710 = 11 × 610, 2640 = 11 × 240', '4270 ÷ 11 = 388.18…', 'Answer: <b>4270</b>']}},
 {id:'o6', topic:'odd', src:'Book', q:'Odd pair: 16–18, 56–63, 96–108, 86–99. (Enter the first number.)', tpl:T3.custom, p:{given:['4 pairs'], find:'odd pair', ans:86, ansText:'86–99', steps:['Ratio inside each pair: 16 : 18 = 8 : 9; 56 : 63 = 8 : 9; 96 : 108 = 8 : 9', '86 : 99 is not 8 : 9 (86 is not even a multiple of 8)', 'Answer: <b>86–99</b>']}},
 {id:'o7', topic:'odd', src:'Book', q:'Odd one out: ABYZ, CDWX, EFUV, GHTV.', tpl:T3.custom, p:{given:['letter groups'], find:'odd one', ph:'group', ans:NaN, check:chkStr('GHTV'), ansText:'GHTV', steps:['Opposite letters add to 27: A–Z, B–Y ✓; C–X, D–W ✓; E–V, F–U ✓', 'G–T ✓ but H should pair with S, not V', 'Answer: <b>GHTV</b> (should be GHST)']}},
 {id:'o8', topic:'odd', src:'Book', q:'Odd one out: PQXZ, CQBN, ABDF, PRMN.', tpl:T3.custom, p:{given:['letter groups'], find:'odd one', ph:'group', ans:NaN, check:chkStr('ABDF'), ansText:'ABDF', steps:['Look for vowels', 'Only ABDF contains a vowel (A)', 'Answer: <b>ABDF</b>']}},
 {id:'o9', topic:'odd', src:'Book', q:'Odd one out: Bird, Kite, Crow, Sparrow.', tpl:T3.custom, p:{given:['4 words'], find:'odd one', ph:'word', ans:NaN, check:chkWord(['bird']), ansText:'Bird', steps:['Kite, crow, sparrow are kinds of bird', '"Bird" is the class itself', 'Answer: <b>Bird</b>']}},
 {id:'o10', topic:'odd', src:'Book', q:'Odd one out: Bangalore, Nagpur, Bhopal, Ranchi.', tpl:T3.custom, p:{given:['4 cities'], find:'odd one', ph:'word', ans:NaN, check:chkWord(['nagpur']), ansText:'Nagpur', steps:['Bangalore, Bhopal, Ranchi are state capitals', 'Nagpur is not (Mumbai is Maharashtra\'s capital)', 'Answer: <b>Nagpur</b>']}},
 {id:'o11', topic:'odd', src:'Self-check', q:'Odd one out: 9, 25, 49, 63, 81.', tpl:T3.custom, p:{given:['5 numbers'], find:'odd one', ans:63, ansText:'63', steps:['9 = 3², 25 = 5², 49 = 7², 81 = 9²', '63 is not a perfect square', 'Answer: <b>63</b>']}},
 {id:'y1', topic:'syl', src:'Book Q1', q:'Some goats are vegetarians. All vegetarians are blessed.<br>I. Some goats are blessed. II. At least some blessed are vegetarians.', tpl:T3.syl, p:{T:['goats', 'vegetarians', 'blessed'], prem:[S('some', 0, 1), S('all', 1, 2)], concl:[S('some', 0, 2), S('some', 2, 1)]}},
 {id:'y2', topic:'syl', src:'Book Q2', q:'Some pictures are beds. All beds are trees.<br>I. Some pictures are trees. II. At least some trees are beds.', tpl:T3.syl, p:{T:['pictures', 'beds', 'trees'], prem:[S('some', 0, 1), S('all', 1, 2)], concl:[S('some', 0, 2), S('some', 2, 1)]}},
 {id:'y3', topic:'syl', src:'Book', q:'Some actors are singers. All singers are dancers.<br>I. Some actors are dancers. II. No singer is an actor.', tpl:T3.syl, p:{T:['actors', 'singers', 'dancers'], prem:[S('some', 0, 1), S('all', 1, 2)], concl:[S('some', 0, 2), S('no', 1, 0)]}},
 {id:'y4', topic:'syl', src:'Book', q:'All harmoniums are instruments. All instruments are flutes.<br>I. All flutes are instruments. II. All harmoniums are flutes.', tpl:T3.syl, p:{T:['harmoniums', 'instruments', 'flutes'], prem:[S('all', 0, 1), S('all', 1, 2)], concl:[S('all', 2, 1), S('all', 0, 2)]}},
 {id:'y5', topic:'syl', src:'Book', q:'Some mangoes are yellow. Some fruits are mangoes.<br>I. Some mangoes are green. II. Fruits are yellow.', tpl:T3.custom, p:{given:['Some + Some'], find:'A–E', ph:'A–E or "only I"', ans:NaN, check:chkSyl(3), ansText:'D (neither follows)', steps:['I talks about "green", which is not in the statements ⇒ cannot follow', 'II: Some + Some ⇒ no definite conclusion between fruits and yellow', 'Answer: <b>D: neither follows</b>']}},
 {id:'y6', topic:'syl', src:'Book', q:'No bird is a mammal. All mammals are animals.<br>I. No bird is an animal. II. No mammal is a bird.', tpl:T3.syl, p:{T:['birds', 'mammals', 'animals'], prem:[S('no', 0, 1), S('all', 1, 2)], concl:[S('no', 0, 2), S('no', 1, 0)]}},
 {id:'y7', topic:'syl', src:'Book', q:'All doctors are humans. Some humans are teachers.<br>I. Some doctors can be teachers. II. Some teachers are doctors.', tpl:T3.syl, p:{T:['doctors', 'humans', 'teachers'], prem:[S('all', 0, 1), S('some', 1, 2)], concl:[S('canSome', 0, 2), S('some', 2, 0)]}},
 {id:'y8', topic:'syl', src:'Book', q:'All pencils are sticks. Some sticks are boxes.<br>I. Some boxes are pencils. II. All pencils are boxes.', tpl:T3.syl, p:{T:['pencils', 'sticks', 'boxes'], prem:[S('all', 0, 1), S('some', 1, 2)], concl:[S('some', 2, 0), S('all', 0, 2)]}},
 {id:'y9', topic:'syl', src:'Book', q:'All books are papers. Some papers are files.<br>I. Some papers are books. II. Some files are books.', tpl:T3.syl, p:{T:['books', 'papers', 'files'], prem:[S('all', 0, 1), S('some', 1, 2)], concl:[S('some', 1, 0), S('some', 2, 0)]}},
 {id:'y10', topic:'syl', src:'Practice Q12 (key error)', q:'No pen is a marker. Some markers are erasers.<br>I. Some erasers are pens. II. No pen is an eraser.', tpl:T3.syl, p:{T:['pens', 'markers', 'erasers'], prem:[S('no', 0, 1), S('some', 1, 2)], concl:[S('some', 2, 0), S('no', 0, 2)]}},
 {id:'y11', topic:'syl', src:'Self-check', q:'All roses are flowers. Some flowers are red. Does "Some roses are red" follow? (yes/no)', tpl:T3.custom, p:{given:['All + Some'], find:'yes / no', ph:'yes / no', ans:NaN, check:chkYN(false), ansText:'No', steps:['The middle term (flowers) is the predicate of the All statement', 'The red flowers may all be non-roses', 'Answer: <b>No</b>']}},
 {id:'y12', topic:'syl', src:'Self-check', q:'Which term of a syllogism does NOT appear in the conclusion?', tpl:T3.custom, p:{given:['3 terms'], find:'term', ph:'major / minor / middle', ans:NaN, check:chkWord(['middle', 'middle term']), ansText:'the middle term', steps:['Major term = predicate of the conclusion; minor term = subject', 'The middle term links the two premises and drops out', 'Answer: <b>middle term</b>']}},
 {id:'y13', topic:'syl', src:'Practice', q:'All cats are dogs. No dog is a rat.<br>I. No cat is a rat. II. Some rats are cats.', tpl:T3.syl, p:{T:['cats', 'dogs', 'rats'], prem:[S('all', 0, 1), S('no', 1, 2)], concl:[S('no', 0, 2), S('some', 2, 0)]}},
 {id:'y14', topic:'syl', src:'Practice', q:'Some pens are pencils. No pencil is a scale.<br>I. Some pens are not scales. II. All scales are pens.', tpl:T3.syl, p:{T:['pens', 'pencils', 'scales'], prem:[S('some', 0, 1), S('no', 1, 2)], concl:[S('somenot', 0, 2), S('all', 2, 0)]}},
 {id:'r1', topic:'blood', src:'Book Ex 1', q:'Arun said, "Ishika is the daughter of my mother\'s daughter." How is Arun related to Ishika?', tpl:T3.custom, p:{given:['Ishika = Arun\'s mother\'s daughter\'s daughter'], find:'Arun → Ishika', ph:'e.g. uncle', ans:NaN, check:chkWord(['uncle']), ansText:'(maternal) uncle', steps:[relTreeSVG(['mother', 'daughter', 'daughter'], 'Arun'), 'Arun\'s mother\'s daughter = Arun\'s sister', 'Her daughter = Arun\'s niece', 'Reverse the question: Arun is Ishika\'s mother\'s brother', 'Answer: <b>maternal uncle</b>']}},
 {id:'r2', topic:'blood', src:'Book Ex 2', q:'Pointing to a man, Akshay said, "His son is my son\'s uncle." How is the man related to Akshay?', tpl:T3.custom, p:{given:['man\'s son = Akshay\'s son\'s uncle'], find:'man → Akshay', ph:'e.g. uncle', ans:NaN, check:chkWord(['father']), ansText:'father', steps:['My son\'s uncle = my brother', 'My brother\'s father = my father', 'Answer: <b>father</b>']}},
 {id:'r3', topic:'blood', src:'Book', q:'A man says of a lady in a picture, "She is my nephew\'s maternal grandmother." How is she related to the man\'s sister (who has no other sister)?', tpl:T3.custom, p:{given:['the man has one sister'], find:'lady → sister', ph:'relation', ans:NaN, check:chkWord(['mother']), ansText:'mother', steps:['The nephew\'s mother is the man\'s only sister', 'Maternal grandmother = mother\'s mother', 'Answer: <b>mother</b>']}},
 {id:'r4', topic:'blood', src:'Book', q:'Meenakshi is Kirti\'s sister. Kaavya is Kirti\'s mother. Dipesh is Kaavya\'s father. How is Meenakshi related to Dipesh?', tpl:T3.custom, p:{given:['3 links'], find:'Meenakshi → Dipesh', ph:'relation', ans:NaN, check:chkWord(['granddaughter']), ansText:'granddaughter', steps:['Meenakshi and Kirti are sisters; their mother is Kaavya', 'Kaavya\'s father is Dipesh: two generations above Meenakshi', 'Meenakshi is female', 'Answer: <b>granddaughter</b>']}},
 {id:'r5', topic:'blood', src:'Book', q:'P + Q: P is brother of Q; R − S: R is father of S; S / T: S is sister of T; T × U: T is mother of U. Which means "O is mother of N"? (a) L+M/N−O (b) L−M×O/P (c) N/M×L/O (d) M+L/O×N', tpl:T3.custom, p:{given:['codes'], find:'option', ph:'a–d', ans:NaN, check:v => /^\(?d\)?$/i.test(String(v).trim()) ? 'ok' : (String(v).trim() ? 'no' : 'blank'), ansText:'(d)', steps:['We need "O × N" at the end (O mother of N)', 'Only (d) ends with O × N', 'Check (d): M brother of L; L sister of O; O mother of N ✓', 'Answer: <b>(d)</b>']}},
 {id:'r6', topic:'blood', src:'Book', q:'Introducing a woman, a man said, "Her husband is the only son of my father." How is the woman related to the man?', tpl:T3.custom, p:{given:['only son of my father'], find:'woman → man', ph:'relation', ans:NaN, check:chkWord(['wife']), ansText:'wife', steps:['The only son of my father = the man himself', 'So her husband is the man', 'Answer: <b>wife</b>']}},
 {id:'r7', topic:'blood', src:'Book', q:'Pointing to a person, a man said, "His father is the son of my mother\'s only son." How is the man related to the person?', tpl:T3.custom, p:{given:['my mother\'s only son = me'], find:'man → person', ph:'relation', ans:NaN, check:chkWord(['grandfather']), ansText:'grandfather', steps:['My mother\'s only son = me', 'His father is my son ⇒ he is my grandson', 'Answer: <b>grandfather</b>']}},
 {id:'r8', topic:'blood', src:'Book', q:'A and B are brothers. M is the father of A and the brother of S. K is the mother of S. How is K related to B?', tpl:T3.custom, p:{given:['A, B brothers', 'M father of A, brother of S', 'K mother of S'], find:'K → B', ph:'relation', ans:NaN, check:chkWord(['grandmother']), ansText:'grandmother (B is K\'s grandson)', steps:['K is the mother of S, so also of S\'s brother M', 'M is the father of B', 'Answer: K is B\'s <b>grandmother</b> (B is K\'s grandson)']}},
 {id:'r9', topic:'blood', src:'Book', q:'Seven people A–G: four adults, three children (F and G boys). A and D are brothers; E is married to one brother and has two children; B is married to D and G is their child. Who is C?', tpl:T3.custom, p:{given:['4 adults, 3 children'], find:'C', ph:'e.g. E\'s son', ans:NaN, check:v => /daughter/i.test(v) && /\be\b/i.test(v) ? 'ok' : (String(v).trim() ? 'no' : 'blank'), ansText:'E\'s daughter', steps:['Adults: A, D (brothers), B (D\'s wife) ⇒ E is A\'s wife', 'Children: F, G, C. G is B and D\'s child ⇒ E\'s two children are F and C', 'F and G are the only boys ⇒ C is a girl', 'Answer: <b>E\'s daughter</b>']}},
 {id:'r10', topic:'blood', src:'Self-check', q:'The son of my father\'s sister is my ___.', tpl:T3.rel, p:{who:'I', other:'He', words:['father', 'sister', 'son']}},
 {id:'r11', topic:'blood', src:'Self-check', q:'The husband of my sister is my ___.', tpl:T3.rel, p:{who:'I', other:'He', words:['sister', 'husband']}},
 {id:'r12', topic:'blood', src:'Practice', q:'Riya says, "He is the son of my father\'s only brother." How is he related to Riya?', tpl:T3.rel, p:{who:'Riya', other:'He', words:['father', 'brother', 'son']}},
 {id:'c1', topic:'code', src:'Book Ex 3', q:'If DPT is EQU, what is TRY?', tpl:T3.code, p:{rule:'shift1', w1:'DPT', c1:'EQU', w2:'TRY'}},
 {id:'c2', topic:'code', src:'Book Ex 4', q:'BLOWN is coded BLNOW. How is RIGHT coded?', tpl:T3.code, p:{rule:'sort', w1:'BLOWN', c1:'BLNOW', w2:'RIGHT'}},
 {id:'c3', topic:'code', src:'Book Ex 5', q:'PAC is coded 61. What is NEP?', tpl:T3.code, p:{rule:'rsum', w1:'PAC', c1:'61', w2:'NEP'}},
 {id:'c4', topic:'code', src:'Book Ex 6', q:'MADAM = *?#?* and DOOM = #%%*. Which could be LAD? (a) ?#% (b) &?# (c) *#/ (d) ??#', tpl:T3.custom, p:{given:['M = *, A = ?, D = #, O = %'], find:'LAD', ph:'option or code', ans:NaN, check:v => /^\(?b\)?$/i.test(String(v).trim()) || String(v).replace(/\s/g, '') === '&?#' ? 'ok' : (String(v).trim() ? 'no' : 'blank'), ansText:'(b) &?#', steps:['MADAM ⇒ M = *, A = ?, D = #; DOOM ⇒ O = %', 'LAD = (new symbol for L) ? #', 'Only (b) ends in ?#', 'Answer: <b>(b) &?#</b>']}},
 {id:'c5', topic:'code', src:'Book', q:'CAMEL is coded DBNFM. How is ROOM coded?', tpl:T3.code, p:{rule:'shift1', w1:'CAMEL', c1:'DBNFM', w2:'ROOM'}},
 {id:'c6', topic:'code', src:'Book', q:'BLEPIN = 987416 and MATPIN = 123416. What is TABLE?', tpl:T3.custom, p:{given:['letter ↔ digit'], find:'TABLE', ph:'digits', ans:32987, ansText:'32987', steps:['BLEPIN: B 9, L 8, E 7, P 4, I 1, N 6', 'MATPIN: A 2, T 3 (P 4, I 1, N 6 match; the book also gives M the digit 1, a slip, but M is not needed)', 'TABLE = T3 A2 B9 L8 E7', 'Answer: <b>32987</b>']}},
 {id:'c7', topic:'code', src:'Book', q:'"hi mi si" = Air is life; "si ni zi" = Balloon of Air; "ci zi mi" = Life of Pl. What is the code for "Pl"?', tpl:T3.custom, p:{given:['3 sentences'], find:'code of Pl', ph:'code', ans:NaN, check:chkStr('ci'), ansText:'ci', steps:['Air in sentences 1 and 2 ⇒ common code si', 'of in 2 and 3 ⇒ zi; life in 1 and 3 ⇒ mi', 'Sentence 3: ci zi mi = Life of Pl ⇒ the leftover', 'Answer: <b>ci</b>']}},
 {id:'c8', topic:'code', src:'Book', q:'321 = Glass of Tea; 426 = Tea is Brown; 796 = Trunks are Brown. Code for "is"?', tpl:T3.custom, p:{given:['3 sentences'], find:'code of is', ans:4, ansText:'4', steps:['Tea in 1 and 2 ⇒ 2', 'Brown in 2 and 3 ⇒ 6', '426: leftover 4', 'Answer: <b>4</b>']}},
 {id:'c9', topic:'code', src:'Book', q:'ENTHALPY = 50.5. What is ENTROPY?', tpl:T3.code, p:{rule:'half', w1:'ENTHALPY', c1:'50.5', w2:'ENTROPY'}},
 {id:'c10', topic:'code', src:'Book', q:'From D onwards every alternate letter is written as a capital (D, F, H, …, Z); other letters are small. Code the 3rd day after Monday.', tpl:T3.custom, p:{given:['capitals: D F H J L N P R T V X Z'], find:'code', ph:'case matters', ans:NaN, check:chkStr('THuRsDay', true), ansText:'THuRsDay', steps:['3rd day after Monday = Thursday', 'Capitals: T, H, R, D (all in the list); u, s, a, y small', 'Answer: <b>THuRsDay</b>']}},
 {id:'c11', topic:'code', src:'Self-check', q:'If CAT = DBU, then DOG = ?', tpl:T3.code, p:{rule:'shift1', w1:'CAT', c1:'DBU', w2:'DOG'}},
 {id:'c12', topic:'code', src:'Self-check', q:'"564" = all the best; "736" = best of luck; "423" = all is luck. Code for "all"?', tpl:T3.custom, p:{given:['3 sentences'], find:'code of all', ans:4, ansText:'4', steps:['"all" is in sentences 1 and 3: 564 ∩ 423 = 4', 'Answer: <b>4</b>']}},
 {id:'c13', topic:'code', src:'Self-check', q:'What is the reverse position (Z = 1) of R?', tpl:T3.custom, p:{given:['R = 18'], find:'reverse position', ans:9, ansText:'9', steps:['Reverse position = 27 − position', '27 − 18', 'Answer: <b>9</b>']}},
];
const TOPICS3 = {odd:'Odd man out', syl:'Syllogism', blood:'Blood relations', code:'Coding–decoding'};

/* ---------- generators ---------- */
const STERMS = [['cats', 'dogs', 'rats'], ['pens', 'pencils', 'books'], ['boys', 'students', 'players'], ['cars', 'buses', 'trains'], ['roses', 'flowers', 'plants'], ['chairs', 'tables', 'desks'], ['apples', 'fruits', 'trees'], ['kings', 'queens', 'knights'], ['clouds', 'rains', 'storms']];
const QS = ['all', 'all', 'some', 'no'];
const GEN3 = {
  syl(){ const T = pick(STERMS), p1 = pick(QS), p2 = pick(QS), prem = [Math.random() < 0.8 ? S(p1, 0, 1) : S(p1, 1, 0), Math.random() < 0.8 ? S(p2, 1, 2) : S(p2, 2, 1)];
    const cq = () => { const q = pick(['all', 'some', 'no', 'somenot', 'some', 'canSome']), pr = pick([[0, 2], [2, 0], [0, 2], [1, 0], [2, 1]]); return S(q, pr[0], pr[1]); };
    let c1 = cq(), c2 = cq(); if (Math.random() < 0.25){ const pr = pick([[0, 2], [2, 0]]); c1 = S('some', pr[0], pr[1]); c2 = S('no', pr[0], pr[1]); }
    if (JSON.stringify(c1) === JSON.stringify(c2)) return GEN3.syl();
    return {q:`${stTxt(prem[0], T)}. ${stTxt(prem[1], T)}.<br>I. ${stTxt(c1, T)}. II. ${stTxt(c2, T)}.`, tpl:T3.syl, p:{T, prem, concl:[c1, c2]}}; },
  blood(){ const W = Object.keys(RSTEP).filter(w => RSTEP[w][0] !== 'spouse'); for (let k = 0; k < 50; k++){ const n = rnd(2, 3), words = Array.from({length:n}, () => pick(W)); if (words.slice(1).some((w, i) => RSTEP[words[i]][0] === 'parent' && RSTEP[w][0] === 'child')) continue; if (Math.random() < 0.3){ const at = rnd(1, n); words.splice(at, 0, RSTEP[words[at - 1]][1] === 'M' ? 'wife' : 'husband'); } const r = relCompose(words); if (!r || r.maybeSelf || r.name === 'yourself') continue;
      const who = pick(['Ravi', 'Anita', 'Kabir', 'Meera', 'Arjun', 'Divya']), other = RSTEP[words[words.length - 1]][1] === 'M' ? 'He' : 'She'; return {q:`${who} says, "${other} is my ${words.join('\'s ')}." How is ${other.toLowerCase() === 'he' ? 'he' : 'she'} related to ${who}?`, tpl:T3.rel, p:{who, other, words}}; } return GEN3.blood(); },
  code(){ const words = ['TABLE', 'MOUSE', 'PLANT', 'RIVER', 'CHAIR', 'LIGHT', 'WATER', 'GREEN', 'BRAIN', 'STONE', 'CLOUD', 'FRUIT', 'MANGO', 'TIGER'], [w1, w2] = shuffle(words), rule = pick(['shift1', 'shift2', 'shift-1', 'shift3', 'opp', 'rev', 'sort', 'sum', 'rsum', 'alt', 'revshift1']), R = CRULES.find(x => x.id === rule);
    return {q:`If ${w1} is coded ${R.f(w1)}, how is ${w2} coded?`, tpl:T3.code, p:{rule, w1, c1:R.f(w1), w2}}; },
  odd(){ const props = [['perfect squares', n => Number.isInteger(Math.sqrt(n)), () => rnd(2, 15) ** 2], ['multiples of 7', n => n % 7 === 0, () => 7 * rnd(3, 30)], ['primes', isPrime, () => pick([11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71])], ['multiples of 11', n => n % 11 === 0, () => 11 * rnd(10, 90)], ['perfect cubes', n => Math.round(Math.cbrt(n)) ** 3 === n, () => rnd(2, 9) ** 3]];
    const [nm, f, g] = pick(props); const set = new Set(); while (set.size < 4) set.add(g()); let bad; do { bad = rnd(10, 999); } while (f(bad) || bad % 2 !== [...set][0] % 2 && Math.random() < 0.5); const items = shuffle([...set, bad]);
    return {q:`Odd one out: ${items.join(', ')}.`, tpl:T3.custom, p:{given:[items.join(', ')], find:'odd one', ans:bad, ansText:String(bad), steps:['Test properties one by one until exactly ONE number fails', `The others are all ${nm}: ${[...set].join(', ')}`, `Answer: <b>${bad}</b>`]}}; },
};
function genEx3(topic){ const g = GEN3[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS3[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR3 = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'Odd one out: 3, 5, 11, 14, 17, 21', opts:['14', '21', '11', '3'], a:0, why:'Only even number.'},
 {q:'Odd one out: 5720, 6710, 2640, 4270', opts:['4270', '5720', '6710', '2640'], a:0, why:'Others are multiples of 11.'},
 {q:'Odd one out: ABYZ, CDWX, EFUV, GHTV', opts:['GHTV', 'ABYZ', 'CDWX', 'EFUV'], a:0, why:'Opposite letters: H pairs with S.'},
 {q:'Odd one out: Insurance, Provident Fund, Salary, Shares', opts:['Salary', 'Insurance', 'Shares', 'Provident Fund'], a:0, why:'Income vs savings/investments.'},
 {q:'A property that splits the options 2–2 is:', opts:['the wrong property', 'the right property', 'enough to answer', 'always about primes'], a:0, why:'The right property isolates exactly one.'},
 {q:'"All A are B" gives which conversion?', opts:['Some B are A', 'All B are A', 'No B is A', 'Nothing'], a:0, why:'Only partial conversion.'},
 {q:'All A are B; All B are C. Then:', opts:['All A are C', 'All C are A', 'Some C are not A', 'No conclusion'], a:0, why:'All + All ⇒ All.'},
 {q:'Some A are B; All B are C. Then:', opts:['Some A are C', 'All A are C', 'No A is C', 'No conclusion'], a:0, why:'Some + All ⇒ Some.'},
 {q:'All A are B; No B is C. Then:', opts:['No A is C', 'Some A are C', 'All C are A', 'No conclusion'], a:0, why:'All + No ⇒ No.'},
 {q:'Some A are B; Some B are C. Then:', opts:['No definite conclusion', 'Some A are C', 'All A are C', 'No A is C'], a:0, why:'Some + Some ⇒ nothing.'},
 {q:'No bird is a mammal. All mammals are animals. I: No bird is an animal. II: No mammal is a bird.', opts:['Only II', 'Only I', 'Both', 'Neither'], a:0, why:'II is the conversion of the first statement.'},
 {q:'All doctors are humans. Some humans are teachers. I: Some doctors can be teachers. II: Some teachers are doctors.', opts:['Only I', 'Only II', 'Both', 'Neither'], a:0, why:'A possibility follows; a definite "some" does not.'},
 {q:'"Some A are B" and "No A is B" as conclusions with no definite answer give:', opts:['either I or II', 'neither', 'both', 'only I'], a:0, why:'A complementary pair: exactly one is always true.'},
 {q:'The term absent from the conclusion is the:', opts:['middle term', 'major term', 'minor term', 'premise'], a:0, why:'It links the two premises.'},
 {q:'The predicate of the conclusion is the:', opts:['major term', 'minor term', 'middle term', 'subject'], a:0, why:'Major term; the subject is the minor term.'},
 {q:'Son of my father\'s sister is my:', opts:['cousin', 'nephew', 'brother', 'uncle'], a:0, why:'Father\'s sister = aunt; her son = cousin.'},
 {q:'Husband of my sister is my:', opts:['brother-in-law', 'uncle', 'cousin', 'father-in-law'], a:0, why:'Sister\'s husband.'},
 {q:'"Ishika is the daughter of my mother\'s daughter," says Arun. Arun is Ishika\'s:', opts:['maternal uncle', 'father', 'brother', 'cousin'], a:0, why:'Mother\'s daughter = sister.'},
 {q:'"Her husband is the only son of my father." The woman is the man\'s:', opts:['wife', 'sister', 'mother', 'daughter'], a:0, why:'The only son of my father = me.'},
 {q:'"His father is the son of my mother\'s only son." The speaker is the person\'s:', opts:['grandfather', 'father', 'uncle', 'brother'], a:0, why:'My mother\'s only son = me.'},
 {q:'Meenakshi is Kirti\'s sister; Kaavya is Kirti\'s mother; Dipesh is Kaavya\'s father. Meenakshi is Dipesh\'s:', opts:['granddaughter', 'daughter', 'niece', 'sister'], a:0, why:'Two generations down, female.'},
 {q:'If DPT is EQU, TRY is:', opts:['USZ', 'SQX', 'UTZ', 'USY'], a:0, why:'Each letter +1.'},
 {q:'BLOWN → BLNOW. RIGHT →', opts:['GHIRT', 'HIRGT', 'SJHIU', 'THIGR'], a:0, why:'Alphabetical order.'},
 {q:'PAC = 61. NEP =', opts:['46', '40', '66', '80'], a:0, why:'Reverse positions: 13 + 22 + 11.'},
 {q:'ENTHALPY = 50.5. ENTROPY =', opts:['56.5', '113', '50', '57'], a:0, why:'Sum of positions ÷ 2 = 113/2.'},
 {q:'Opposite letter of G:', opts:['T', 'S', 'U', 'R'], a:0, why:'7 + 20 = 27.'},
 {q:'M and N are opposite letters. Their positions add to:', opts:['27', '26', '13', '14'], a:0, why:'Every opposite pair adds to 27 (13 + 14).'},
 {type:'Assertion–Reason', q:'<b>A:</b> From "All A are B" we can say "Some B are A". <b>R:</b> A universal affirmative converts only partially.', opts:AR3, a:0, why:'Conversion by limitation.'},
 {type:'Assertion–Reason', q:'<b>A:</b> "All pencils are sticks; some sticks are boxes" does not give "Some boxes are pencils". <b>R:</b> All + Some (middle term as predicate of All) gives no definite conclusion.', opts:AR3, a:0, why:'The boxes may be sticks that are not pencils.'},
 {type:'Assertion–Reason', q:'<b>A:</b> In syllogism we must use general knowledge to judge conclusions. <b>R:</b> Statements are assumed true even if they disagree with facts.', opts:AR3, a:3, why:'A is false; R is true.'},
];
/* ---------- pattern drill ---------- */
const POPTS = ['All A are C', 'Some A are C', 'No A is C', 'Some A are not C', 'No definite conclusion'];
const PITEMS = [['All A are B. All B are C.', 0, 'All + All ⇒ All.'], ['Some A are B. All B are C.', 1, 'Some + All ⇒ Some.'], ['All A are B. No B is C.', 2, 'All + No ⇒ No.'], ['Some A are B. No B is C.', 3, 'Some + No ⇒ Some not.'], ['All A are B. Some B are C.', 4, 'Middle term not distributed.'], ['Some A are B. Some B are C.', 4, 'Some + Some ⇒ nothing.'],
  ['No A is B. All B are C.', 4, 'A could be inside or outside C.'], ['All A are B. All C are B.', 4, 'Both inside B, no link.'], ['No A is B. No B is C.', 4, 'Two negatives ⇒ nothing.'], ['All B are A. All B are C.', 1, 'B is inside both A and C ⇒ the B-members are A and C ⇒ Some A are C.'], ['All A are B. Some C are not B.', 4, 'Gives Some C are not A, nothing about "A … C" in this order.'], ['Some B are A. All B are C.', 1, 'The A-that-are-B are inside C.']];
let PI = 0, PSC = {right:0, done:0, streak:0}, PO = [];

/* ================= renderers ================= */
const RL = LAB.render, AL = LAB.after;
RL.start = () => `
 <section class="panel"><div class="eyebrow">Chapter 3 · Unit II Algebra</div>
  <h2>Mathematical logic: four kinds of reasoning puzzles</h2>
  <p class="big-idea"><b>The big idea:</b> every question here is solved by <b>testing a rule against every item</b>. Odd man out: find the property all but one share. Syllogism: draw a Venn diagram and ask "is this true in EVERY diagram?" Blood relations: draw a generation-wise tree. Coding: guess a rule, check it on every letter, then apply it. Never use general knowledge where the question says not to.</p>
  <div class="map">
   <button class="mapcard" data-go="odd"><span class="q">Odd man out</span><span class="t">A property tester shows which rule isolates exactly one item.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="syl"><span class="q">Syllogism Venn lab</span><span class="t">Build any two statements; see every possible diagram and a counter-example.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="blood"><span class="q">Family-tree builder</span><span class="t">Chain "my mother's brother's son…" and see the relation and generations.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="code"><span class="q">Code cracker</span><span class="t">Alphabet strip, rule finder and sentence-code eliminator.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="drill"><span class="q">Syllogism patterns</span><span class="t">Two premises → which conclusion? The 12 patterns that cover the exam.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX3.length} book questions + random practice.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>Answer formats</h3><ol class="steps"><li>Syllogism: type <code>A</code>–<code>E</code> or words: <code>only I</code>, <code>only II</code>, <code>either</code>, <code>neither</code>, <code>both</code>.</li><li>Relations: one word, e.g. <code>uncle</code>, <code>granddaughter</code>. Codes: the code itself (<code>USZ</code>, <code>46</code>).</li><li>The chapter is worth 18 marks with Unit II; questions are mostly MCQs, so speed matters: practise with the random buttons.</li></ol></section>`;

const OPRE = {'3, 5, 11, 14, 17, 21':'num', '5720, 6710, 2640, 4270':'num', '9, 25, 49, 63, 81':'num', '16-18, 56-63, 96-108, 86-99':'pair', 'ABYZ, CDWX, EFUV, GHTV':'let', 'PQXZ, CQBN, ABDF, PRMN':'let'};
RL.odd = () => `
 <section class="panel"><h2>Odd man out: the property tester</h2>
  <p class="big-idea"><b>Big idea:</b> the right property is shared by ALL BUT ONE. If a property splits the items 2–2 or 3–2, it is the wrong property; move on. Check: even/odd, prime, square, cube, divisibility, digit sum; for pairs the ratio or difference inside; for letters vowels, gaps and opposite letters (A–Z, B–Y: positions add to 27).</p>
  <div class="actions"><span class="lbl">Book sets:</span>${Object.keys(OPRE).map(k => `<button class="btn small" data-os="${k}">${k}</button>`).join('')}</div>
  <div class="ctrl"><label>Items (comma separated) <input class="inp" id="oIn" value="5720, 6710, 2640, 4270" style="width:100%;max-width:300px"></label><label>Type <select id="oK"><option value="num">numbers</option><option value="pair">number pairs (a-b)</option><option value="let">letter groups</option></select></label></div>
  <div id="oOut"></div></section>`;
AL.odd = () => {
  const run = () => { const items = $('#oIn').value.split(',').map(s => s.trim()).filter(Boolean), kind = $('#oK').value; if (items.length < 3){ $('#oOut').innerHTML = '<p class="note">Enter at least 3 items.</p>'; return; }
    const res = oddAnalyse(items, kind), hits = res.filter(r => r.odd >= 0).sort((a, b) => a.rank - b.rank);
    $('#oOut').innerHTML = `<div class="tablewrap"><table><thead><tr><th>Property</th>${items.map(i => `<th>${i}</th>`).join('')}<th>Verdict</th></tr></thead><tbody>${res.map(r => `<tr ${r.odd >= 0 ? 'style="background:color-mix(in srgb,var(--pos) 12%,transparent)"' : ''}><td>${r.name}</td>${r.vals.map((v, i) => `<td style="${i === r.odd ? 'color:var(--neg);font-weight:700' : ''}">${v === true ? '✓' : v === false ? '✗' : v}</td>`).join('')}<td>${r.odd >= 0 ? `isolates <b>${items[r.odd]}</b>${r.rank === 2 ? ' <span class="note">(weak: only that one has it)</span>' : ''}` : '—'}</td></tr>`).join('')}</tbody></table></div>
     <p>${hits.length ? `<b>Best answer: ${items[hits[0].odd]}</b> (all the others share "${hits[0].name}").${new Set(hits.map(h => h.odd)).size > 1 ? ` Other properties also isolate ${[...new Set(hits.slice(1).map(h => items[h.odd]))].filter(x => x !== items[hits[0].odd]).join(', ') || 'the same item'}; prefer a property that ALL BUT ONE have, over one that only a single item has.` : ''}` : 'No single tested property isolates one item: think about meaning or another rule.'}</p>`; };
  $('#oIn').oninput = run; $('#oK').onchange = run; $$('[data-os]').forEach(b => b.onclick = () => { $('#oIn').value = b.dataset.os; $('#oK').value = OPRE[b.dataset.os]; run(); }); run();
};

let SY = {T:['goats', 'vegetarians', 'blessed'], prem:[S('some', 0, 1), S('all', 1, 2)], concl:[S('some', 0, 2), S('some', 2, 1)]};
const SYPRE = {'Goats (Q1)':'y1', 'Actors':'y3', 'Harmoniums':'y4', 'Birds':'y6', 'Doctors':'y7', 'Pencils':'y8', 'Pens (either)':'y10'};
const QOPT = [['all', 'All … are …'], ['no', 'No … are …'], ['some', 'Some … are …'], ['somenot', 'Some … are not …'], ['canSome', 'Some … can be …'], ['canAll', 'All … can be …']];
RL.syl = () => `
 <section class="panel"><h2>Syllogism Venn lab</h2>
  <p class="big-idea"><b>Big idea:</b> a conclusion <b>follows</b> only if it is true in <b>every</b> Venn diagram the statements allow. One counter-example diagram kills it. "Can be / possibility" conclusions are the opposite: one diagram where it happens is enough.</p>
  <div class="actions"><span class="lbl">Book questions:</span>${Object.keys(SYPRE).map(k => `<button class="btn small" data-sp="${k}">${k}</button>`).join('')}</div>
  <div class="ctrl"><label>Term 1 <input class="inp sT" data-i="0" style="width:110px"></label><label>Middle term <input class="inp sT" data-i="1" style="width:110px"></label><label>Term 3 <input class="inp sT" data-i="2" style="width:110px"></label></div>
  <div id="syB"></div><div id="syOut"></div></section>
 <section class="panel"><h3>Rules (quick recall)</h3>${table(['Premises', 'Conclusion'], [['All A are B + All B are C', 'All A are C'], ['Some A are B + All B are C', 'Some A are C'], ['All A are B + No B is C', 'No A is C'], ['Some A are B + No B is C', 'Some A are not C'], ['All + Some (middle term as predicate of All), Some + Some, No + No', 'no definite conclusion'], ['All A are B', 'Some B are A (never All B are A)'], ['Some / No A … B', 'Some / No B … A'], ['"Some X are Y" vs "No X is Y", neither definite', 'either I or II']], {txt:true})}</section>`;
AL.syl = () => {
  const stEd = (st, key, i, lbl) => `<div class="ctrl" style="margin:4px 0"><span class="lbl" style="min-width:110px">${lbl}</span><select class="sq" data-k="${key}" data-i="${i}">${QOPT.filter(([q]) => key === 'concl' || !q.startsWith('can')).map(([q, t]) => `<option value="${q}" ${st.q === q ? 'selected' : ''}>${t}</option>`).join('')}</select><select class="ss" data-k="${key}" data-i="${i}">${SY.T.map((t, k) => `<option value="${k}" ${st.s === k ? 'selected' : ''}>${t}</option>`).join('')}</select><span>→</span><select class="sp" data-k="${key}" data-i="${i}">${SY.T.map((t, k) => `<option value="${k}" ${st.p === k ? 'selected' : ''}>${t}</option>`).join('')}</select><span class="note">${stTxt(st, SY.T)}</span></div>`;
  const draw = () => { $$('.sT').forEach(x => x.value = SY.T[+x.dataset.i]);
    $('#syB').innerHTML = stEd(SY.prem[0], 'prem', 0, 'Statement 1') + stEd(SY.prem[1], 'prem', 1, 'Statement 2') + stEd(SY.concl[0], 'concl', 0, 'Conclusion I') + stEd(SY.concl[1], 'concl', 1, 'Conclusion II');
    const bind = (cls, f) => $$(cls).forEach(x => x.onchange = () => { const st = SY[x.dataset.k][+x.dataset.i]; f(st, x.value); draw(); });
    bind('.sq', (st, v) => st.q = v); bind('.ss', (st, v) => st.s = +v); bind('.sp', (st, v) => st.p = +v);
    const bad = [...SY.prem, ...SY.concl].some(st => st.s === st.p); if (bad){ $('#syOut').innerHTML = '<p class="trap">A statement needs two different terms.</p>'; return; }
    const r = sylSolve(SY.prem, SY.concl); if (!r.ms.length){ $('#syOut').innerHTML = '<p class="trap">These two statements contradict each other: no diagram satisfies both.</p>'; return; }
    const cells = SY.concl.map((c, i) => { const x = r.res[i]; return `<div class="calc"><div class="lbl">Conclusion ${i ? 'II' : 'I'}: ${stTxt(c, SY.T)}</div><p><b style="color:${x.follows ? 'var(--pos)' : 'var(--neg)'}">${x.follows ? '✓ follows' : '✗ does not follow'}</b>: ${isPoss(c) ? (x.follows ? 'possible in at least one diagram.' : 'impossible in every diagram.') : x.always ? 'true in every diagram.' : 'here is a diagram where it is FALSE:'}</p>${!isPoss(c) && !x.always ? sylSVG(SY.T, modelMark(x.counter), 'counter-example (× = has members, shaded = empty)') : isPoss(c) && x.follows ? sylSVG(SY.T, modelMark(x.example), 'a diagram where it happens') : ''}</div>`; }).join('');
    $('#syOut').innerHTML = `<div class="grid2"><div>${sylSVG(SY.T, summaryMark(r.ms), `all ${r.ms.length} possible diagrams combined`)}<p class="note">Shaded = empty in every diagram · × = has members in every diagram · ? = depends on the diagram.</p></div><div class="stat acc" style="align-self:start"><span>Answer</span><b>${SYLL[r.ans]}: ${SYLT[r.ans]}</b></div></div><div class="grid2">${cells}</div>`; };
  $$('.sT').forEach(x => x.oninput = () => { SY.T[+x.dataset.i] = x.value || '?'; draw(); });
  $$('[data-sp]').forEach(b => b.onclick = () => { const e = EX3.find(x => x.id === SYPRE[b.dataset.sp]); SY = JSON.parse(JSON.stringify(e.p)); draw(); }); draw();
};

let RCH = ['mother', 'daughter', 'daughter'];
RL.blood = () => `
 <section class="panel"><h2>Family-tree builder</h2>
  <p class="big-idea"><b>Big idea:</b> start from the speaker ("my"), move one relation at a time, and write each person's <b>generation</b> (+1 parent, −1 child, 0 sibling or spouse) and <b>gender</b>. The generation difference plus the line (straight, sibling, by marriage) names the relation.</p>
  <div class="actions"><span class="lbl">Add:</span>${Object.keys(RSTEP).map(w => `<button class="btn small" data-rw="${w}">${w}</button>`).join('')}<button class="btn small" id="rUndo">⌫ undo</button><button class="btn small" id="rClr">clear</button></div>
  <div class="actions"><span class="lbl">Book chains:</span><button class="btn small" data-rc="mother,daughter,daughter">Arun: mother's daughter's daughter</button><button class="btn small" data-rc="father,sister,son">father's sister's son</button><button class="btn small" data-rc="sister,husband">sister's husband</button><button class="btn small" data-rc="mother,father">mother's father</button><button class="btn small" data-rc="wife,brother">wife's brother</button></div>
  <div id="rOut"></div></section>
 <section class="panel"><h2>Coded relations (P + Q style)</h2>
  <p class="note">Book code: <b>+</b> brother of · <b>−</b> father of · <b>/</b> sister of · <b>×</b> mother of. Read left to right: "M + L" = M is the brother of L.</p>
  <div class="ctrl"><label>Expression <input class="inp" id="cdE" value="M+L/O×N" style="width:180px;font-family:var(--f-mono)"></label></div>
  <div class="actions"><span class="lbl">Options:</span>${['L+M/N−O', 'L−M×O/P', 'N/M×L/O', 'M+L/O×N'].map(x => `<button class="btn small" data-ce="${x}">${x}</button>`).join('')}</div><div id="cdOut"></div></section>
 <section class="panel"><h3>Relation names</h3>${table(['Relation', 'Name', 'Relation', 'Name'], [['father\'s / mother\'s father', 'grandfather', 'uncle\'s / aunt\'s child', 'cousin'], ['father\'s brother', 'uncle (paternal)', 'mother\'s brother', 'maternal uncle'], ['father\'s sister', 'aunt', 'spouse\'s brother / sister', 'brother- / sister-in-law'], ['sister\'s husband', 'brother-in-law', 'brother\'s wife', 'sister-in-law'], ['spouse\'s father / mother', 'father- / mother-in-law', 'brother\'s / sister\'s child', 'nephew / niece']], {txt:true})}
  <p class="trap"><b>Traps:</b> "only son of my father/mother" = the speaker (if male); answer from the asked person's side ("how is A related to B" ⇒ A is B's ___); don't assume a gender the question doesn't give.</p></section>`;
AL.blood = () => {
  const draw = () => { if (!RCH.length){ $('#rOut').innerHTML = '<p class="note">Add a relation to start: e.g. mother.</p>'; return; } const r = relCompose(RCH);
    $('#rOut').innerHTML = `<p style="font-size:18px">My <b>${RCH.join('\'s ')}</b> is my <b style="color:var(--accent)">${r ? r.name : '(no single standard name)'}</b>${r && r.maybeSelf ? ' <span class="note">(careful: a parent\'s son or daughter could also be the speaker; e.g. "my mother\'s only son" = me)</span>' : ''}</p>${relTreeSVG(RCH, 'Me')}${r ? `<p class="note">Generation difference: ${r.trail[r.trail.length - 1][1] > 0 ? '+' : ''}${r.trail[r.trail.length - 1][1]}. Reverse: I am my ${RCH.join('\'s ')}'s ${reverseName(r)}.</p>` : ''}`; };
  $$('[data-rw]').forEach(b => b.onclick = () => { if (RCH.length < 5) RCH.push(b.dataset.rw); draw(); }); $('#rUndo').onclick = () => { RCH.pop(); draw(); }; $('#rClr').onclick = () => { RCH = []; draw(); };
  $$('[data-rc]').forEach(b => b.onclick = () => { RCH = b.dataset.rc.split(','); draw(); }); draw();
  const OPS = {'+':'brother', '−':'father', '-':'father', '/':'sister', '×':'mother', '*':'mother', 'x':'mother'};
  const cd = () => { const s = $('#cdE').value.replace(/\s/g, ''), toks = s.match(/[A-Za-z]|[+\-−\/×*]/g) || []; const ppl = [], ops = []; toks.forEach((t, i) => (i % 2 ? ops : ppl).push(t));
    if (ppl.length < 2 || ops.length !== ppl.length - 1 || ops.some(o => !OPS[o])){ $('#cdOut').innerHTML = '<p class="note">Write people and symbols alternately, e.g. M+L/O×N.</p>'; return; }
    const lines = ops.map((o, i) => `${ppl[i]} is the ${OPS[o]} of ${ppl[i + 1]}`), words = ops.map(o => OPS[o]).reverse(), r = relCompose(words);
    $('#cdOut').innerHTML = `<ol class="steps">${lines.map(l => `<li>${l}</li>`).join('')}<li class="final">From ${ppl[ppl.length - 1]}'s side: ${ppl[0]} is ${ppl[ppl.length - 1]}'s ${words.join('\'s ')} ⇒ <b>${ppl[0]} is the ${r ? r.name : '?'} of ${ppl[ppl.length - 1]}</b>. The last link says <b>${lines[lines.length - 1]}</b>.</li></ol>`; };
  $('#cdE').oninput = cd; $$('[data-ce]').forEach(b => b.onclick = () => { $('#cdE').value = b.dataset.ce; cd(); }); cd();
};
function reverseName(r){ const [u, d, s1, s2] = r.key.split(',').map(Number), back = `${d},${u},${s2},${s1}`, nm = RNAME[back]; return nm ? `${nm[0]} / ${nm[1]} (depends on my gender)` : 'relative'; }

RL.code = () => `
 <section class="panel"><h2>Code cracker</h2>
  <p class="big-idea"><b>Big idea:</b> write the alphabet with its positions first (30 seconds, saves many errors). Guess a rule from the first letter, <b>check it on every letter</b>, then apply it. Shortcuts: E J O T Y = 5 10 15 20 25; reverse position = 27 − position; opposite letters add to 27.</p>
  <div class="tablewrap"><table><tbody><tr><th>Letter</th>${ABC.split('').map(c => `<td style="text-align:center;font-weight:700">${c}</td>`).join('')}</tr><tr><th>Position</th>${ABC.split('').map((c, i) => `<td style="text-align:center">${i + 1}</td>`).join('')}</tr><tr><th>Reverse</th>${ABC.split('').map((c, i) => `<td style="text-align:center;color:var(--muted)">${26 - i}</td>`).join('')}</tr></tbody></table></div></section>
 <section class="panel"><h2>Rule finder</h2>
  <div class="ctrl"><label>Word <input class="inp" id="cW" value="PAC" style="width:120px"></label><label>is coded <input class="inp" id="cC" value="61" style="width:120px"></label><label>New word <input class="inp" id="cN" value="NEP" style="width:120px"></label></div>
  <div class="actions"><span class="lbl">Book:</span>${[['DPT', 'EQU', 'TRY'], ['BLOWN', 'BLNOW', 'RIGHT'], ['PAC', '61', 'NEP'], ['CAMEL', 'DBNFM', 'ROOM'], ['ENTHALPY', '50.5', 'ENTROPY']].map(a => `<button class="btn small" data-cw="${a.join(',')}">${a[0]} → ${a[1]}</button>`).join('')}</div><div id="cOut"></div></section>
 <section class="panel"><h2>Sentence codes: eliminate common words</h2>
  <p class="note">One line per sentence: <code>codes = words</code>. A word's code is common to every sentence containing it and absent from the rest.</p>
  <textarea id="sIn" rows="4" style="width:100%;font-family:var(--f-mono);font-size:14px;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink)">hi mi si = Air is life
si ni zi = Balloon of Air
ci zi mi = Life of Pl</textarea>
  <div class="actions"><button class="btn small" data-ss="hi mi si = Air is life|si ni zi = Balloon of Air|ci zi mi = Life of Pl">Air / Pl</button><button class="btn small" data-ss="3 2 1 = Glass of Tea|4 2 6 = Tea is Brown|7 9 6 = Trunks are Brown">Glass of Tea</button><button class="btn small" data-ss="5 6 4 = all the best|7 3 6 = best of luck|4 2 3 = all is luck">all the best</button></div><div id="sOut"></div></section>`;
AL.code = () => {
  const run = () => { const w = cleanW($('#cW').value), c = $('#cC').value.trim().toUpperCase().replace(/\s/g, ''), n = cleanW($('#cN').value); if (!w || !c){ $('#cOut').innerHTML = ''; return; }
    const hits = CRULES.filter(R => R.f(w) === c);
    $('#cOut').innerHTML = `<div class="tablewrap"><table><thead><tr><th>Letter</th>${w.split('').map(x => `<th style="text-align:center">${x}</th>`).join('')}</tr></thead><tbody><tr><td>position</td>${w.split('').map(x => `<td style="text-align:center">${pos(x)}</td>`).join('')}</tr><tr><td>reverse</td>${w.split('').map(x => `<td style="text-align:center">${27 - pos(x)}</td>`).join('')}</tr>${/^[A-Z]+$/.test(c) && c.length === w.length ? `<tr><td>code letter</td>${c.split('').map(x => `<td style="text-align:center">${x}</td>`).join('')}</tr><tr><td>change</td>${c.split('').map((x, i) => { const d = pos(x) - pos(w[i]); return `<td style="text-align:center">${d > 0 ? '+' : ''}${d}</td>`; }).join('')}</tr>` : ''}</tbody></table></div>
     ${hits.length ? `<p>Rule${hits.length > 1 ? 's that fit' : ''}: <b>${hits.map(h => h.name).join(' / ')}</b></p>${n ? `<p class="final" style="font-size:18px">${n} → <b style="color:var(--accent)">${[...new Set(hits.map(h => h.f(n)))].join(' or ')}</b></p>` : ''}` : '<p class="trap">None of the standard rules fits. Look at the "change" row for a pattern (e.g. +1, +2, +3 …), or try symbols / rearrangements by hand.</p>'}`; };
  ['#cW', '#cC', '#cN'].forEach(s => $(s).oninput = run); $$('[data-cw]').forEach(b => b.onclick = () => { const [w, c, n] = b.dataset.cw.split(','); $('#cW').value = w; $('#cC').value = c; $('#cN').value = n; run(); }); run();
  const sr = () => { const L = parseSentences($('#sIn').value); if (!L.length){ $('#sOut').innerHTML = ''; return; } const {words, cand} = sentenceSolve(L);
    $('#sOut').innerHTML = table(['Word', 'In sentences', 'Code'], words.map(w => [w, L.map((l, i) => l.words.includes(w) ? i + 1 : null).filter(Boolean).join(', '), cand[w].length === 1 ? `<b>${cand[w][0]}</b>` : cand[w].length ? `${cand[w].join(' or ')} <span class="note">(not fixed)</span>` : '?']), {firstTxt:true, txt:true}); };
  $('#sIn').oninput = sr; $$('[data-ss]').forEach(b => b.onclick = () => { $('#sIn').value = b.dataset.ss.split('|').join('\n'); sr(); }); sr();
};

RL.drill = () => `
 <section class="panel"><h2>Syllogism patterns: what follows about A and C?</h2>
  <p class="lede">Twelve premise pairs cover almost every exam question. Answer fast; the explanation appears after each.</p><div id="pq"></div></section>`;
AL.drill = () => { PO = shuffle(PITEMS.map((_, k) => k)); PI = 0; PSC = {right:0, done:0, streak:0}; pRender(); };
function pRender(){
  const box = $('#pq'); if (!box) return;
  if (PI >= PO.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${PSC.right}/${PSC.done}.</b></div><div class="actions"><button class="btn primary" id="pAgain">Play again</button></div>`; $('#pAgain').onclick = () => AL.drill(); return; }
  const [q] = PITEMS[PO[PI]];
  box.innerHTML = `<div class="actions"><span class="badge">${PI + 1} / ${PITEMS.length}</span><span class="badge ok">Correct: ${PSC.right}</span><span class="badge big">Streak: ${PSC.streak}</span></div><p style="font-size:19px">${q}</p><div class="actions">${POPTS.map((o, k) => `<button class="btn po" data-k="${k}">${o}</button>`).join('')}</div><div id="pWhy"></div>`;
  $$('.po', box).forEach(b => b.onclick = () => { if ($('#pWhy').innerHTML) return; const [, a, why] = PITEMS[PO[PI]], k = +b.dataset.k; PSC.done++;
    if (k === a){ PSC.right++; PSC.streak++; b.classList.add('sel'); } else { PSC.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.po[data-k="${a}"]`, box).classList.add('sel'); }
    $('#pWhy').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's "${POPTS[a]}".`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="pNext">Next</button></div>`;
    $('#pNext').onclick = () => { PI++; pRender(); }; });
}

let EXF3 = 'all';
RL.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX3.length} questions from the CBSE book. Syllogism answers <code>A</code>–<code>E</code>; relations as one word; codes as written.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS3)].map(([k, v]) => `<button class="btn small ${EXF3 === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS3).filter(([k]) => GEN3[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX3.filter(e => EXF3 === 'all' || e.topic === EXF3).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS3[e.topic]}, e)))).join('')}</div>`;
AL.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF3 = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx3(b.dataset.gen), {fresh:true})));
};
RL.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">Every answer comes with its reason. Your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AL.quiz = () => quizStart();
RL.sheet = () => `
 <section class="panel"><h2>Formula sheet</h2>
  ${table(['Topic', 'Key points'], [['Odd man out', 'the property shared by all but one · check numbers (even, prime, square, cube, ÷ 3/9/11, digit sum), pairs (ratio, difference), letters (vowel, gaps, opposite pairs)'], ['Syllogism parts', 'major premise, minor premise, conclusion · major term = predicate of conclusion · minor term = subject · middle term in both premises, not in the conclusion'], ['Syllogism method', 'treat statements as true · Venn diagram · follows only if true in EVERY diagram · "can be" follows if possible in ONE'], ['Syllogism rules', 'All + All ⇒ All · Some + All ⇒ Some · All + No ⇒ No · Some + No ⇒ Some not · All + Some, Some + Some ⇒ none · All A B ⇒ Some B A · complementary pair ⇒ either'], ['Blood relations', 'generation tree: parent +1, child −1, sibling/spouse 0 · □ male ○ female · only son of my father = me'], ['Coding', 'A = 1 … Z = 26 · reverse = 27 − n · opposite pairs sum 27 · EJOTY = 5, 10, 15, 20, 25 · shift, rearrange, sums, symbols, common words']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Reversing "All": All A are B does NOT give All B are A.</li><li>Using real-world facts in syllogisms ("birds are animals").</li><li>Missing "either I or II" when the two conclusions are a complementary pair.</li><li>Answering from the wrong side in blood relations; assuming gender.</li><li>Checking a code rule on the first letter only.</li>
  <li>Book slips: Practice Q12 (pen/marker/eraser) key says (d), the correct answer is (c) either; in BLEPIN/MATPIN, I and M are both coded 1 in the book's data.</li></ul></section>`;

LAB.examples = EX3;
