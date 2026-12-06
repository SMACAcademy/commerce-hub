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

/* ================= LAB03 UPGRADE (2026-12-06): an animation + example dropdown + commerce cards on every concept tab =================
   xbox ids: od (Odd man out) · sg (Syllogism) · br (Blood relations) · cc (Coding–decoding). Item = {id, t, tag, q, steps, k, d, biz};
   k/d drive the scene and tests/test03.py re-solves k/d in Python. Book items reuse the verified EX3 steps; new items get their
   steps from the same engines the tabs use (oddAnalyse, T3.syl/sylSolve, T3.rel/relCompose, T3.code/CRULES). */
document.head.insertAdjacentHTML('beforeend', `<style>
.u3tiles{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 10px}
.u3tile{padding:6px 10px;border:2px solid var(--line);border-radius:8px;font-family:var(--f-mono);font-size:14px;background:var(--paper);text-align:center}
.u3tile small{display:block;font-size:12px;color:var(--muted)}
.u3tile.ok{border-color:var(--pos)}.u3tile.no{border-color:var(--neg);background:color-mix(in srgb,var(--neg) 10%,var(--paper))}
.u3tile.odd{border-color:var(--neg);border-width:3px;font-weight:700;background:color-mix(in srgb,var(--neg) 16%,var(--paper))}
.u3cells{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 8px}
.u3c{min-width:32px;text-align:center;border:1.5px solid var(--line);border-radius:6px;padding:3px 5px;font-family:var(--f-mono);font-size:14px;background:var(--paper)}
.u3c small{display:block;font-size:10.5px;color:var(--muted)}
.u3c.hot{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,var(--paper))}
.u3c.out{border-color:var(--pos)}.u3c.dim{opacity:.28}.u3c.cut{text-decoration:line-through;opacity:.45}
.u3fig{max-width:300px;margin:0 auto}.u3fig.sm{max-width:210px}
.u3ln{font-size:14.5px;margin:4px 0;padding:3px 6px;border-radius:6px}.u3ln.hot{background:color-mix(in srgb,var(--accent) 12%,transparent)}
.u3lbl{font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin-top:6px}
</style>`);
const u3seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const u3Lbl = s => { s = String(s).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); return s.length > 58 ? s.slice(0, 56) + '…' : s; };
const u3Set = (sel, v) => { const e = $(sel); if (!e) return; e.value = v; e.dispatchEvent(new Event('input')); };
function u3FromEx(id, k, d, extra){ const e = EX3.find(x => x.id === id), r = buildEx(Object.assign({topicLabel:TOPICS3[e.topic]}, e)), steps = r.steps.slice();
  if (!/Answer:/.test(steps[steps.length - 1])) steps.push(`Answer: <b>${r.ansText}</b>`);
  return Object.assign({id, t:u3Lbl(e.q), tag:'Book', q:`${e.q} <span class="note">(${e.src})</span>`, steps, k, d}, extra || {}); }
const u3Sec = (id, lbl, items, gen, load, intro) => `
 <section class="panel"><h3>Watch it build up</h3><p class="note">${intro}</p>
  ${player(id, lbl)}<div class="scene"><div id="${id}G" style="min-width:0"></div><div id="${id}R" style="min-width:0"></div></div>
  <h3 style="margin-top:16px">Worked examples: pick one and it loads into the picture above</h3>
  ${xbox(id, {items, gen, load, label:'Examples', preGen:3})}</section>`;
const u3Biz = cards => `<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">${cards.map(c => bizCard(c[0], c[1])).join('')}</div></section>`;

/* ---------- generators made safe: no ambiguous odd-man-out sets, no code with two possible rules ---------- */
const U3G = {odd:GEN3.odd, code:GEN3.code};
const u3OddClear = (items, i) => oddAnalyse(items.map(String), 'num').every(r => r.odd < 0 || r.rank > 1 || r.odd === i);
GEN3.odd = () => { for (let k = 0; k < 2000; k++){ const g = U3G.odd(), items = g.p.given[0].split(', '), i = items.indexOf(String(g.p.ans)); if (i >= 0 && u3OddClear(items, i)) return g; } return U3G.odd(); };
GEN3.code = () => { for (let k = 0; k < 200; k++){ const g = U3G.code(), p = g.p; if (new Set(CRULES.filter(R => R.f(p.w1) === p.c1).map(R => R.f(p.w2))).size === 1) return g; } return U3G.code(); };

/* ---------- Odd man out: the property tester, one row at a time ---------- */
const u3Cell = v => v === true ? '✓' : v === false ? '✗' : String(v);
const u3Split = cells => { const c = {}; cells.forEach(x => c[x] = (c[x] || 0) + 1); return `splits ${Object.values(c).sort((a, b) => b - a).join('–')}`; };
function u3OddRows(items, kind, odd, prefer){ // rows from the lab's own property engine: up to 2 that fail, then the one that works
  const res = oddAnalyse(items, kind), wrong = res.filter(r => r.odd < 0 && new Set(r.vals.map(String)).size > 1).slice(0, 2);
  let hits = res.filter(r => r.odd === odd).sort((a, b) => a.rank - b.rank); if (prefer && hits.some(h => h.name === prefer)) hits = hits.filter(h => h.name === prefer);
  return wrong.concat(hits.slice(0, 1)).map(r => ({name:r.name, cells:r.vals.map(u3Cell), odd:r.odd})); }
function u3OddSteps(items, rows, odd, why, ans){ const s = ['Test one property at a time on EVERY item. The right property is shared by all but one.'];
  rows.forEach(r => s.push(`${r.name}: ${items.map((x, i) => `${x} ${r.cells[i]}`).join(', ')} ⇒ ${r.odd < 0 ? `${u3Split(r.cells)}, wrong property` : `only <b>${items[r.odd]}</b> differs, right property`}`));
  if (why) s.push(why); s.push(`Answer: <b>${ans != null ? ans : items[odd]}</b>`); return s; }
const u3Odd = (items, kind, odd, o = {}) => { const rows = o.rows || u3OddRows(items, kind, odd, o.prefer);
  return {id:o.id, t:o.t || u3Lbl(o.q), tag:o.tag || 'New', q:o.q, steps:o.steps || u3OddSteps(items, rows, odd, o.why, o.ans), k:'odd', d:{items, kind, odd, rows, prop:o.prop || null}, biz:o.biz}; };
const u3Row = (name, cells, odd) => ({name, cells, odd});
const u3Tk = s => s.split('').map(c => c === '1' ? '✓' : '✗');
function odScene(it, t){
  const G = $('#odG'), R = $('#odR'); if (!G || !R) return; const d = it.d, n = d.rows.length, fin = t >= 0.92;
  const cur = d.rows.filter((r, i) => t >= 0.06 + 0.8 * i / n).length, row = cur ? d.rows[cur - 1] : null;
  const cls = i => fin ? (i === d.odd ? 'odd' : 'ok') : !row ? '' : row.odd >= 0 ? (i === row.odd ? 'no' : 'ok') : row.cells[i] === '✓' ? 'ok' : row.cells[i] === '✗' ? 'no' : '';
  G.innerHTML = `<div class="u3lbl">${row && !fin ? `testing: ${row.name}` : fin ? 'the odd one out' : 'the items'}</div>
   <div class="u3tiles">${d.items.map((x, i) => `<div class="u3tile ${cls(i)}">${x}${row && !fin ? `<small>${row.cells[i]}</small>` : ''}</div>`).join('')}</div>
   <p class="note">${fin ? `All the others share "${d.rows[d.rows.length - 1].name}". <b>${d.items[d.odd]}</b> does not.` : row ? (row.odd < 0 ? `This property ${u3Split(row.cells)}: more than one item is different, so it is the wrong property.` : `Exactly one item is different: this is the right property.`) : 'Press Play: each property is tested on every item.'}</p>`;
  R.innerHTML = `<div class="u3lbl">properties tested</div>${d.rows.map((r, i) => `<div class="u3ln ${i === cur - 1 && !fin ? 'hot' : ''}" style="${i < cur ? '' : 'opacity:.3'}">${i < cur ? (r.odd < 0 ? '✗' : '✓') : '·'} ${r.name}${i < cur ? ` <span class="note">${r.odd < 0 ? u3Split(r.cells) : `isolates ${d.items[r.odd]}`}</span>` : ''}</div>`).join('')}
   ${fin ? `<div class="stat acc" style="margin-top:8px"><span>Answer</span><b>${d.items[d.odd]}</b></div>` : ''}`;
}
const odLoad = it => { const d = it.d; if (['num', 'pair', 'let'].includes(d.kind) && $('#oIn')){ $('#oK').value = d.kind; u3Set('#oIn', d.items.map(x => x.replace(/–/g, '-')).join(', ')); }
  playLoop('od', 1.6 + 1.1 * d.rows.length, t => odScene(it, t), 1); };
const u3OddBook = (id, items, kind, odd, rows, prefer) => u3FromEx(id, 'odd', u3Odd(items, kind, odd, {rows, prefer, q:''}).d);
const OD_ITEMS = [
  u3OddBook('o1', ['Mango', 'Apple', 'Potato', 'Cherry', 'Blackberry'], 'word', 2, [u3Row('is a fruit', u3Tk('11011'), 2)]),
  u3OddBook('o2', ['Cow–Buffalo', 'Cock–Hen', 'Horse–Mare', 'Dog–Bitch', 'Peacock–Peahen'], 'word', 0, [u3Row('male → female of the same animal', u3Tk('01111'), 0)]),
  u3OddBook('o3', ['3', '5', '11', '14', '17', '21'], 'num', 3),
  u3OddBook('o4', ['Insurance', 'Provident Fund', 'Salary', 'Shares'], 'word', 2, [u3Row('a saving or investment', u3Tk('1101'), 2)]),
  u3OddBook('o5', ['5720', '6710', '2640', '4270'], 'num', 3, null, '÷ 11'),
  u3OddBook('o6', ['16–18', '56–63', '96–108', '86–99'], 'pair', 3),
  u3OddBook('o7', ['ABYZ', 'CDWX', 'EFUV', 'GHTV'], 'let', 3, null, 'ends are opposite letters (sum 27)'),
  u3OddBook('o8', ['PQXZ', 'CQBN', 'ABDF', 'PRMN'], 'let', 2),
  u3OddBook('o9', ['Bird', 'Kite', 'Crow', 'Sparrow'], 'word', 0, [u3Row('names one kind of bird', u3Tk('0111'), 0)]),
  u3OddBook('o10', ['Bangalore', 'Nagpur', 'Bhopal', 'Ranchi'], 'word', 1, [u3Row('a state capital', u3Tk('1011'), 1)]),
  u3OddBook('o11', ['9', '25', '49', '63', '81'], 'num', 3, null, 'perfect square'),
  u3Odd(['Cash', 'Debtors', 'Stock', 'Machinery', 'Bills receivable'], 'word', 3, {id:'odc1', tag:'Commerce', t:'Which is not a current asset?', q:'Which one is not a current asset? Cash, Debtors, Stock, Machinery, Bills receivable.',
    rows:[u3Row('turns into cash within a year', u3Tk('11101'), 3)], why:'Machinery is kept for years to produce goods: a fixed (non-current) asset.', biz:'In a balance sheet the current assets are listed together. Putting machinery among them would overstate how quickly the firm can pay its bills.'}),
  u3Odd(['GST', 'Customs duty', 'Income tax', 'Excise duty'], 'word', 2, {id:'odc2', tag:'Commerce', t:'Which is not an indirect tax?', q:'Which one is not an indirect tax? GST, Customs duty, Income tax, Excise duty.',
    rows:[u3Row('collected through the price of goods (indirect)', u3Tk('1101'), 2)], why:'Income tax is paid directly by the person who earns the income.', biz:'A trader collects GST, customs and excise inside the price and passes them to the government; income tax is charged on the trader\'s own profit.'}),
  u3Odd(['1100', '1342', '1782', '2021', '2530'], 'num', 3, {id:'odc3', tag:'Commerce', t:'Invoice numbers: the one not made by the rule', prefer:'÷ 11', q:'A billing program makes every invoice number a multiple of 11. One of these was typed by hand and breaks the rule. Which? 1100, 1342, 1782, 2021, 2530.',
    why:'2021 = 11 × 183 + 8, so it leaves a remainder.', biz:'Check rules like this (check digits in GSTIN, barcodes and bank account numbers) catch typing mistakes before an entry is posted.'}),
  u3Odd(['8', '27', '64', '100', '125'], 'num', 3, {id:'ode1', tag:'Exam', t:'Odd one out: 8, 27, 64, 100, 125', prefer:'perfect cube', q:'Odd one out: 8, 27, 64, 100, 125.', why:'8 = 2³, 27 = 3³, 64 = 4³, 125 = 5³; 100 is not a cube.'}),
  u3Odd(['BDF', 'HJL', 'NPR', 'TVY'], 'let', 3, {id:'ode2', tag:'Exam', t:'Odd one out: BDF, HJL, NPR, TVY', prefer:'gaps between letters', q:'Odd one out: BDF, HJL, NPR, TVY.', why:'The gaps should be 2, 2; in TVY the second gap is 3 (V → Y).'}),
  u3Odd(['3–27', '4–64', '5–125', '6–200'], 'pair', 3, {id:'ode3', tag:'Exam', t:'Odd pair: 3–27, 4–64, 5–125, 6–200', q:'Choose the odd pair: 3–27, 4–64, 5–125, 6–200.',
    rows:[u3Row('2nd − 1st', ['24', '60', '120', '194'], -1), u3Row('2nd = (1st)³', u3Tk('1110'), 3)], why:'6³ = 216, not 200.'}),
];
const U3ODN = {'perfect squares':'perfect square', 'multiples of 7':'÷ 7', primes:'prime', 'multiples of 11':'÷ 11', 'perfect cubes':'perfect cube'};
const odGen = () => { const g = GEN3.odd(), items = g.p.given[0].split(', '), i = items.indexOf(String(g.p.ans)), prop = g.p.steps[1].match(/all (.*?):/)[1];
  return u3Odd(items, 'num', i, {q:g.q, prefer:U3ODN[prop], prop}); };

/* ---------- Syllogism: statements drawn one at a time, then each conclusion tested ---------- */
function u3Syl(T, prem, concl, o = {}){ let steps;
  if (concl.length === 2) steps = T3.syl({T, prem, concl}).steps;
  else { const r = sylSolve(prem, concl.concat(concl)), x = r.res[0];
    steps = [`Draw both statements on one Venn diagram:<div style="display:flex;justify-content:center">${sylSVG(T, summaryMark(r.ms), 'every diagram allowed by the statements')}</div>`,
      `${stTxt(concl[0], T)}: ${x.always ? 'true in every diagram' : 'true in some diagrams, false in others'}`, `Answer: <b>${x.follows ? 'Yes' : 'No'}</b>`]; }
  return {id:o.id, t:o.t || u3Lbl(o.q), tag:o.tag || 'New', q:o.q, steps, k:concl.length === 2 ? 'syl' : 'syl1', d:{T, prem, concl}, biz:o.biz}; }
function sgScene(it, t){
  const G = $('#sgG'), R = $('#sgR'); if (!G || !R) return; const {T, prem, concl} = it.d, two = concl.length === 2;
  const m1 = MODELS.filter(m => truth(m, prem[0])), r = sylSolve(prem, two ? concl : concl.concat(concl)), ph = t < 0.2 ? 0 : t < 0.46 ? 1 : t < 0.7 ? 2 : 3;
  const mark = ph === 0 ? () => '' : ph === 1 ? summaryMark(m1) : summaryMark(r.ms), seen = concl.map((c, i) => t >= 0.74 + 0.11 * i), fin = t >= 0.95;
  const bad = r.res.findIndex((x, i) => i < concl.length && !isPoss(concl[i]) && !x.always && !x.never && x.counter != null);
  G.innerHTML = `<div class="u3fig">${sylSVG(T, mark, ph === 0 ? 'three terms, nothing drawn yet' : ph === 1 ? 'after statement 1' : 'after both statements')}</div>
   <p class="note">Shaded = must be empty · × = must have members · ? = may or may not.</p>`;
  const verdict = (c, x) => isPoss(c) ? (x.follows ? '✓ possible in some diagram ⇒ follows' : '✗ impossible ⇒ does not follow') : x.always ? '✓ true in every diagram ⇒ follows' : x.never ? '✗ false in every diagram' : '✗ true in some diagrams only ⇒ does not follow';
  R.innerHTML = `<div class="u3lbl">statements</div>${prem.map((p, i) => `<div class="u3ln ${ph === i + 1 ? 'hot' : ''}" style="${ph > i ? '' : 'opacity:.35'}">${i + 1}. ${stTxt(p, T)}</div>`).join('')}
   <div class="u3lbl">conclusions</div>${concl.map((c, i) => `<div class="u3ln ${seen[i] && !seen[i + 1] && !fin ? 'hot' : ''}">${two ? ['I', 'II'][i] : '?'}. ${stTxt(c, T)}${seen[i] ? `<br><b style="color:${r.res[i].follows ? 'var(--pos)' : 'var(--neg)'}">${verdict(c, r.res[i])}</b>` : ''}</div>`).join('')}
   ${fin ? `<div class="stat acc" style="margin-top:8px"><span>Answer</span><b>${two ? `${SYLL[r.ans]}: ${SYLT[r.ans]}` : r.res[0].follows ? 'Yes, it follows' : 'No, it does not follow'}</b></div>` : ''}
   ${fin && bad >= 0 ? `<div class="u3fig sm" style="margin-top:8px">${sylSVG(T, modelMark(r.res[bad].counter), `a diagram where ${two ? ['I', 'II'][bad] : 'it'} is false`)}</div>` : ''}`;
}
const sgLoad = it => { const d = it.d; if (d.concl.length === 2 && $('.sT')){ SY = JSON.parse(JSON.stringify(d)); u3Set('.sT', SY.T[0]); } playLoop('sg', 6, t => sgScene(it, t), 1); };
const u3SylBook = id => { const e = EX3.find(x => x.id === id); return u3FromEx(id, 'syl', JSON.parse(JSON.stringify({T:e.p.T, prem:e.p.prem, concl:e.p.concl}))); };
const SG_ITEMS = ['y1', 'y2', 'y3', 'y4', 'y6', 'y7', 'y8', 'y9', 'y10', 'y13', 'y14'].map(u3SylBook).concat([
  u3FromEx('y11', 'syl1', {T:['roses', 'flowers', 'red things'], prem:[S('all', 0, 1), S('some', 1, 2)], concl:[S('some', 0, 2)]}),
  u3Syl(['invoices', 'documents', 'contracts'], [S('all', 0, 1), S('some', 1, 2)], [S('some', 0, 2), S('canSome', 2, 0)], {id:'sgc1', tag:'Commerce', t:'Invoices, documents, contracts',
    q:'All invoices are documents. Some documents are contracts.<br>I. Some invoices are contracts. II. Some contracts can be invoices.', biz:'A clerk cannot assume an invoice is a contract just because both are documents. A "can be" statement only says it is possible.'}),
  u3Syl(['partners', 'investors', 'employees'], [S('all', 0, 1), S('no', 1, 2)], [S('no', 0, 2), S('some', 2, 0)], {id:'sgc2', tag:'Commerce', t:'Partners, investors, employees',
    q:'All partners are investors. No investor is an employee.<br>I. No partner is an employee. II. Some employees are partners.', biz:'Firm rules are often "All / No" statements. If the rules hold, a partner can never also be on the payroll as an employee.'}),
  u3Syl(['bills', 'overdue items', 'flagged items'], [S('some', 0, 1), S('all', 1, 2)], [S('some', 0, 2), S('some', 2, 1)], {id:'sgc3', tag:'Commerce', t:'Bills, overdue items, flagged items',
    q:'Some bills are overdue items. All overdue items are flagged items.<br>I. Some bills are flagged items. II. Some flagged items are overdue items.', biz:'A collections team flags every overdue item; so the flagged list is sure to contain some bills. Both conclusions are safe.'}),
  u3Syl(['shops', 'factories', 'warehouses'], [S('no', 0, 1), S('some', 1, 2)], [S('somenot', 2, 0), S('some', 0, 2)], {id:'sge1', tag:'Exam', t:'Shops, factories, warehouses',
    q:'No shop is a factory. Some factories are warehouses.<br>I. Some warehouses are not shops. II. Some shops are warehouses.'}),
  u3Syl(['cheques', 'papers', 'receipts'], [S('all', 0, 1), S('some', 1, 2)], [S('some', 0, 2), S('no', 0, 2)], {id:'sge2', tag:'Exam', t:'Cheques, papers, receipts (either–or)',
    q:'All cheques are papers. Some papers are receipts.<br>I. Some cheques are receipts. II. No cheque is a receipt.'}),
]);
const sgGen = () => { const g = GEN3.syl(); return u3Syl(g.p.T, g.p.prem, g.p.concl, {q:g.q}); };

/* ---------- Blood relations: walk the chain one relation at a time on a generation chart ---------- */
function u3Rel(who, words, other, o = {}){ const ex = T3.rel({who, words, other}), r = relCompose(words);
  return {id:o.id, t:o.t || u3Lbl(o.q), tag:o.tag || 'New', q:o.q, steps:ex.steps, k:'rel', d:{who, words, other, name:r.name, ans:r.name, note:o.note || ''}, biz:o.biz}; }
function u3Tree(words, who, k){ const r = relCompose(words), lv = [0].concat(words.map((w, i) => r ? r.trail[i][1] : 0)), n = lv.length,
    W = 100 + 95 * (n - 1), top = Math.max(...lv), bot = Math.min(...lv), Y = l => 30 + (top - l) * 64, H = 78 + (top - bot) * 64, X = i => 50 + i * 95;
  let ln = '', g = '';
  for (let i = 0; i < n; i++){ const x = X(i), y = Y(lv[i]), on = i <= k, hot = i === k && k > 0, f = i && RSTEP[words[i - 1]][1] === 'F', op = on ? 1 : 0.25;
    if (i){ const sp = RSTEP[words[i - 1]][0] === 'spouse'; ln += `<line x1="${X(i - 1)}" y1="${Y(lv[i - 1])}" x2="${x}" y2="${y}" style="stroke:var(--muted);stroke-width:1.6;opacity:${i <= k ? 1 : 0.2};${sp ? 'stroke-dasharray:4 3' : ''}"/>`; }
    const st = `fill:var(--paper);stroke:${hot ? 'var(--accent)' : !i ? 'var(--ink)' : f ? 'var(--a1)' : 'var(--a2)'};stroke-width:${hot ? 3.4 : 2};opacity:${op}`;
    g += f ? `<circle cx="${x}" cy="${y}" r="17" style="${st}"/>` : `<rect x="${x - 17}" y="${y - 17}" width="34" height="34" rx="4" style="${st}"/>`;
    g += `<text x="${x}" y="${y + 5}" text-anchor="middle" style="font-size:12.5px;font-weight:700;fill:var(--ink);opacity:${op}">${!i ? '0' : on ? (lv[i] > 0 ? '+' + lv[i] : lv[i]) : '?'}</text>`;
    g += `<text x="${x}" y="${y + 34}" text-anchor="middle" style="font-size:12.5px;fill:var(--ink);opacity:${op}">${i ? words[i - 1] : who}</text>`; }
  return `<svg viewBox="0 0 ${W} ${H}" style="max-width:${W}px;display:block;margin:auto" role="img" aria-label="relation chain">${ln}${g}</svg>`; }
function brScene(it, t){
  const G = $('#brG'), R = $('#brR'); if (!G || !R) return; const d = it.d, n = d.words.length, k = Math.min(n, Math.floor(u3seg(t, 0.05, 0.82) * n + 1e-9)), fin = t >= 0.9;
  const full = relCompose(d.words), part = k ? relCompose(d.words.slice(0, k)) : null;
  G.innerHTML = `<div class="atw">${u3Tree(d.words, d.who, k)}</div><p class="note">□ male · ○ female · number = generation (+1 = one above ${d.who}) · dashed line = marriage</p>`;
  R.innerHTML = `<div class="u3lbl">one relation at a time</div>${d.words.map((w, i) => `<div class="u3ln ${i === k - 1 && !fin ? 'hot' : ''}" style="${i < k ? '' : 'opacity:.3'}">${i < k ? '→' : '·'} ${i ? 'their' : d.who + '\'s'} ${w}${i < k && full ? ` <span class="note">(generation ${full.trail[i][1] > 0 ? '+' : ''}${full.trail[i][1]})</span>` : ''}</div>`).join('')}
   <p>${k ? `So far: ${d.who}'s ${d.words.slice(0, k).join('\'s ')} = <b>${part ? part.name : '(no single name)'}</b>${part && part.maybeSelf ? ' <span class="note">(or the speaker)</span>' : ''}` : `Start at ${d.who}: generation 0.`}</p>
   ${fin ? `${d.note ? `<p class="note">${d.note}</p>` : ''}<div class="stat acc"><span>Answer</span><b>${d.ans}</b></div>` : ''}`;
}
const brLoad = it => { const b = $('[data-rc]'); if (b && it.d.words.length <= 5){ const keep = b.dataset.rc; b.dataset.rc = it.d.words.join(','); b.click(); b.dataset.rc = keep; }
  playLoop('br', 2 + 1.1 * it.d.words.length, t => brScene(it, t), 1); };
const u3RelBook = (id, who, words, ans, note) => u3FromEx(id, 'rel', {who, words, other:'', name:relCompose(words).name, ans:ans || relCompose(words).name, note:note || ''});
const BR_ITEMS = [
  u3RelBook('r1', 'Arun', ['mother', 'daughter', 'daughter'], 'maternal uncle', 'Ishika is the daughter of Arun\'s sister, so she is his niece. Turn it round: Arun is Ishika\'s maternal uncle.'),
  u3RelBook('r2', 'Akshay', ['brother', 'father'], 'father', 'Akshay\'s son\'s uncle is Akshay\'s brother, the man\'s son. That brother\'s father is Akshay\'s own father.'),
  u3RelBook('r3', 'Sister', ['son', 'mother', 'mother'], 'mother', 'The nephew is the sister\'s son. His mother is the sister herself, and her mother is the lady.'),
  u3RelBook('r4', 'Dipesh', ['daughter', 'daughter'], 'granddaughter', 'Dipesh\'s daughter is Kaavya; Kaavya\'s daughters are Kirti and Meenakshi.'),
  u3RelBook('r5', 'N', ['mother', 'sister', 'brother'], '(d)', 'Option (d), M + L / O × N: O is N\'s mother, L is O\'s sister and M is their brother.'),
  u3RelBook('r6', 'The man', ['wife'], 'wife', 'The only son of the man\'s father is the man himself, so her husband is the man.'),
  u3RelBook('r7', 'The man', ['son', 'son'], 'grandfather', 'The man\'s mother\'s only son is the man. The person\'s father is the man\'s son, so the person is his grandson.'),
  u3RelBook('r8', 'B', ['father', 'mother'], 'grandmother', 'B\'s father is M; M\'s mother is K (she is S\'s mother and M is S\'s brother).'),
  u3RelBook('r9', 'E', ['daughter'], 'E\'s daughter', 'E is married to A; their two children are F and C. F and G are the only boys, so C is a girl.'),
  ...['r10', 'r11', 'r12'].map(id => { const p = EX3.find(x => x.id === id).p; return u3FromEx(id, 'rel', {who:p.who, words:p.words.slice(), other:p.other, name:relCompose(p.words).name, ans:relCompose(p.words).name, note:''}); }),
  u3Rel('Kiran', ['mother', 'brother'], 'He', {id:'brc1', tag:'Commerce', t:'Kiran\'s new manager: her mother\'s brother', q:'Kiran runs a shop and hires a manager. She says, "He is my mother\'s brother." How is the manager related to Kiran?',
    biz:'Hiring a relative is a related-party arrangement. An honest firm records it openly and pays the same salary it would pay an outsider.'}),
  u3Rel('Lata', ['son', 'wife'], 'She', {id:'brc2', tag:'Commerce', t:'Lata\'s nominee: her son\'s wife', q:'Opening a fixed deposit, Lata names her nominee and writes, "She is my son\'s wife." How is the nominee related to Lata?',
    biz:'Bank and insurance forms ask for the nominee\'s relation. Writing it correctly saves the family trouble when the money is claimed.'}),
  u3Rel('The Karta', ['son', 'son'], 'He', {id:'brc3', tag:'Commerce', t:'HUF member: the Karta\'s son\'s son', q:'In a Hindu Undivided Family (HUF) business, the Karta (head) says of a member, "He is my son\'s son." How is the member related to the Karta?',
    biz:'An HUF is taxed as one unit. Its members are counted generation by generation from the common ancestor, so each person\'s exact relation matters.'}),
  u3Rel('Manoj', ['brother', 'son', 'daughter'], 'She', {id:'bre1', tag:'Exam', t:'Manoj: daughter of my brother\'s son', q:'Pointing to a girl, Manoj says, "She is the daughter of my brother\'s son." How is the girl related to Manoj?'}),
  u3Rel('Nisha', ['mother', 'sister', 'husband'], 'He', {id:'bre2', tag:'Exam', t:'Nisha: husband of my mother\'s sister', q:'Nisha says, "He is the husband of my mother\'s sister." How is he related to Nisha?'}),
];
const brGen = () => { const g = GEN3.blood(); return u3Rel(g.p.who, g.p.words, g.p.other, {q:g.q}); };

/* ---------- Coding–decoding: find the rule on the example, then apply it letter by letter ---------- */
const U3SUMS = ['sum', 'rsum', 'half', 'len'], U3MOVE = ['rev', 'sort', 'revshift1'];
function u3CodeRow(w, rule, f){ const R = CRULES.find(x => x.id === rule), n = w.length, k = Math.min(n, Math.floor(f * n + 1e-9));
  const inC = w.split('').map((c, i) => `<div class="u3c ${i === k - 1 && f < 1 ? 'hot' : i < k ? '' : 'dim'}">${c}<small>${pos(c)}</small></div>`).join('');
  let out, res = '';
  if (U3SUMS.includes(rule)){ const v = w.split('').map(c => rule === 'rsum' ? 27 - pos(c) : pos(c)), s = v.slice(0, k).reduce((a, b) => a + b, 0);
    out = v.map((x, i) => `<div class="u3c ${i < k ? 'out' : 'dim'}">${i ? '+' : ''}${i < k ? x : '?'}</div>`).join('') + `<div class="u3c ${k === n ? 'hot' : ''}">= ${s}</div>`;
    if (k === n) res = rule === 'half' ? `${s} ÷ 2 = ${R.f(w)}` : rule === 'len' ? `${s} × ${n} = ${R.f(w)}` : R.f(w); }
  else { const parts = rule === 'posn' || rule === 'rposn' ? w.split('').map(c => String(rule === 'posn' ? pos(c) : 27 - pos(c))) : R.f(w).split('');
    out = parts.map((c, i) => `<div class="u3c ${i < k ? 'out' : 'dim'}">${i < k ? c : '?'}<small>${i < k && /[A-Z]/.test(c) ? pos(c) : '&nbsp;'}</small></div>`).join(''); if (k === n) res = R.f(w); }
  return `<div class="u3cells">${inC}</div><div class="u3cells">${out}</div>${res !== '' ? `<p class="u3ln"><b>${w} → ${res}</b></p>` : ''}`; }
function u3MapRow(d, f){ const M = Object.fromEntries(d.pairs), n = d.word.length, k = Math.min(n, Math.floor(f * n + 1e-9));
  return `<div class="u3cells">${d.word.split('').map((c, i) => `<div class="u3c ${i === k - 1 && f < 1 ? 'hot' : i < k ? '' : 'dim'}">${c}</div>`).join('')}</div>
   <div class="u3cells">${d.word.split('').map((c, i) => `<div class="u3c ${i < k ? (c in M ? 'out' : 'hot') : 'dim'}">${i < k ? (c in M ? M[c] : d.out[i]) : '?'}<small>${i < k && !(c in M) ? 'new' : '&nbsp;'}</small></div>`).join('')}</div>`; }
const u3L = a => a.map(([c, w]) => ({codes:c.split(' '), words:w.toLowerCase().split(' ')}));
function u3SentSolve(lines, target){ const inn = lines.map((l, i) => l.words.includes(target) ? i : -1).filter(i => i >= 0), common = inn.map(i => lines[i].codes).reduce((a, c) => a.filter(x => c.includes(x))),
    other = [...new Set(lines.filter(l => !l.words.includes(target)).flatMap(l => l.codes))], left = common.filter(c => !other.includes(c));
  return {inn, common, other, left:left.length === 1 ? left : sentenceSolve(lines).cand[target]}; }
function ccScene(it, t){
  const G = $('#ccG'), R = $('#ccR'); if (!G || !R) return; const d = it.d, fin = t >= 0.94;
  if (it.k === 'rule'){ const R0 = CRULES.find(x => x.id === d.rule);
    G.innerHTML = `<div class="u3lbl">1 · find the rule on the example: ${d.w1} → ${d.c1}</div>${u3CodeRow(d.w1, d.rule, u3seg(t, 0.04, 0.42))}
     <div class="u3lbl">2 · apply it to ${d.w2}</div>${t >= 0.46 ? u3CodeRow(d.w2, d.rule, u3seg(t, 0.5, 0.9)) : '<p class="note">waiting for the rule…</p>'}`;
    R.innerHTML = `<div class="u3lbl">rule</div><p>${t >= 0.42 ? `<b>${R0.name}</b>: checked on every letter of ${d.w1} ✓` : `Compare ${d.w1} with ${d.c1} letter by letter (small numbers = alphabet positions).`}</p>${fin ? `<div class="stat acc"><span>Answer</span><b>${d.out}</b></div>` : ''}`; }
  else if (it.k === 'map'){ const kk = Math.ceil(u3seg(t, 0.04, 0.4) * d.pairs.length - 1e-9);
    G.innerHTML = `<div class="u3lbl">1 · the key</div><div class="u3cells">${d.pairs.map(([a, b], i) => `<div class="u3c ${i < kk ? 'out' : 'dim'}">${a}<small>${i < kk ? b : '&nbsp;'}</small></div>`).join('')}</div>
     <div class="u3lbl">2 · code ${d.word} letter by letter</div>${t >= 0.44 ? u3MapRow(d, u3seg(t, 0.48, 0.9)) : '<p class="note">building the key…</p>'}`;
    R.innerHTML = `<p class="note">Each letter keeps the same symbol every time it appears. A letter not in the key needs a symbol not used so far.</p>${fin ? `<div class="stat acc"><span>Answer</span><b>${d.out}</b></div>` : ''}`; }
  else { const s = u3SentSolve(d.lines, d.target), ph = t < 0.3 ? 1 : t < 0.58 ? 2 : 3;
    G.innerHTML = `<div class="u3lbl">sentences</div>${d.lines.map((l, i) => `<div class="u3ln ${s.inn.includes(i) && t >= 0.06 ? 'hot' : ''}"><span style="font-family:var(--f-mono)">${l.codes.join(' ')}</span> = ${l.words.map(w => w === d.target && t >= 0.06 ? `<b>${w}</b>` : w).join(' ')}</div>`).join('')}`;
    R.innerHTML = `<div class="u3lbl">codes common to the sentences with "${d.target}"</div>${ph >= 2 ? `<div class="u3cells">${s.common.map(c => `<div class="u3c ${ph >= 3 && s.other.includes(c) ? 'cut' : ph >= 3 ? 'out' : ''}">${c}</div>`).join('')}</div>` : '<p class="note">first find every sentence that contains the word…</p>'}
     ${ph >= 3 ? `<p class="note">Struck out: they also appear in sentences without "${d.target}".</p>` : ''}${fin ? `<div class="stat acc"><span>Answer</span><b>${s.left[0]}</b></div>` : ''}`; }
}
const ccLoad = it => { const d = it.d;
  if (it.k === 'rule' && $('#cW')){ $('#cW').value = d.w1; $('#cC').value = d.c1; u3Set('#cN', d.w2); }
  else if (it.k === 'sent' && $('#sIn')) u3Set('#sIn', d.lines.map(l => `${l.codes.join(' ')} = ${l.words.join(' ')}`).join('\n'));
  playLoop('cc', it.k === 'sent' ? 5 : 2 + 0.35 * ((d.w1 || '').length + (d.w2 || d.word || '').length + (d.pairs ? d.pairs.length : 0)), t => ccScene(it, t), 1); };
function u3CodeRule(rule, w1, c1, w2, o = {}){ return {id:o.id, t:o.t || u3Lbl(o.q), tag:o.tag || 'New', q:o.q, steps:T3.code({rule, w1, c1, w2}).steps, k:'rule', d:{rule, w1, c1, w2, out:CRULES.find(x => x.id === rule).f(w2)}, biz:o.biz}; }
function u3CodeMap(pairs, word, out, o){ const M = Object.fromEntries(pairs);
  const steps = [`Build the key from what is given: ${pairs.map(([a, b]) => `${a} = ${b}`).join(', ')}`, `Code ${word} letter by letter: ${word.split('').map((c, i) => `${c} → ${c in M ? M[c] : out[i] + ' (new)'}`).join(', ')}`, `Answer: <b>${o.ansText || out}</b>`];
  return {id:o.id, t:o.t || u3Lbl(o.q), tag:o.tag || 'New', q:o.q, steps, k:'map', d:{pairs, word, out}, biz:o.biz}; }
function u3CodeSent(lines, target, o){ const s = u3SentSolve(lines, target);
  const steps = [`"${target}" is in sentence${s.inn.length > 1 ? 's' : ''} ${s.inn.map(i => i + 1).join(' and ')}: ${s.inn.map(i => lines[i].codes.join(' ')).join(' | ')}`, `Codes common to ${s.inn.length > 1 ? 'all of them' : 'it'}: ${s.common.join(', ')}`,
    `Strike out codes that also appear in sentences without "${target}" (${s.other.join(', ')}): ${s.left.join(', ')} is left`, `Answer: <b>${s.left[0]}</b>`];
  return {id:o.id, t:o.t || u3Lbl(o.q), tag:o.tag || 'New', q:o.q, steps, k:'sent', d:{lines, target, code:s.left[0]}, biz:o.biz}; }
const u3RuleBook = id => { const p = EX3.find(x => x.id === id).p; return u3FromEx(id, 'rule', {rule:p.rule, w1:p.w1, c1:p.c1, w2:p.w2, out:CRULES.find(x => x.id === p.rule).f(p.w2)}); };
const u3SentBook = (id, rows, target) => { const lines = u3L(rows); return u3FromEx(id, 'sent', {lines, target, code:u3SentSolve(lines, target).left[0]}); };
const U3CAPS = 'DFHJLNPRTVXZ', U3DAY = 'THURSDAY', U3PRO = 'PROFITABLE';
const CC_ITEMS = [
  u3RuleBook('c1'), u3RuleBook('c2'), u3RuleBook('c3'),
  u3FromEx('c4', 'map', {pairs:[['M', '*'], ['A', '?'], ['D', '#'], ['O', '%']], word:'LAD', out:'&?#'}),
  u3RuleBook('c5'),
  u3FromEx('c6', 'map', {pairs:[['B', '9'], ['L', '8'], ['E', '7'], ['P', '4'], ['I', '1'], ['N', '6'], ['A', '2'], ['T', '3']], word:'TABLE', out:'32987'}),
  u3SentBook('c7', [['hi mi si', 'Air is life'], ['si ni zi', 'Balloon of Air'], ['ci zi mi', 'Life of Pl']], 'pl'),
  u3SentBook('c8', [['3 2 1', 'Glass of Tea'], ['4 2 6', 'Tea is Brown'], ['7 9 6', 'Trunks are Brown']], 'is'),
  u3RuleBook('c9'),
  u3FromEx('c10', 'map', {pairs:[...new Set(U3DAY)].map(c => [c, U3CAPS.includes(c) ? c : c.toLowerCase()]), word:U3DAY, out:U3DAY.split('').map(c => U3CAPS.includes(c) ? c : c.toLowerCase()).join('')}),
  u3RuleBook('c11'),
  u3SentBook('c12', [['5 6 4', 'all the best'], ['7 3 6', 'best of luck'], ['4 2 3', 'all is luck']], 'all'),
  u3FromEx('c13', 'map', {pairs:[['R', String(27 - pos('R'))]], word:'R', out:String(27 - pos('R'))}),
  u3CodeMap(U3PRO.split('').map((c, i) => [c, String((i + 1) % 10)]), 'RFE', 'RFE'.split('').map(c => String((U3PRO.indexOf(c) + 1) % 10)).join(''), {id:'ccc1', tag:'Commerce', t:'Cost code PROFITABLE: tag RFE',
    q:'A shop writes cost prices on its tags in a code: the letters of PROFITABLE stand for 1, 2, 3, …, 9, 0 in order. A tag reads RFE. What is the cost price (₹)?', ansText:'₹' + 'RFE'.split('').map(c => String((U3PRO.indexOf(c) + 1) % 10)).join(''),
    biz:'Staff can read the cost while bargaining, so they never sell below cost; customers only see letters. Any ten-letter word with no repeated letter works as a key.'}),
  u3CodeRule('shift2', 'BOX', 'DQZ', 'TEA', {id:'ccc2', tag:'Commerce', t:'Warehouse bin labels: BOX → DQZ', q:'A warehouse labels its bins by moving every letter 2 places forward: BOX is labelled DQZ. What is the label for the TEA bin?',
    biz:'Simple codes keep labels short and uniform. Real stock systems use SKU and barcode numbers, but they too are rules that turn a name into symbols.'}),
  u3CodeSent(u3L([['ka lo mi', 'sell old stock'], ['mi ra pu', 'stock arrives today'], ['lo ze pu', 'sell today only']]), 'today', {id:'ccc3', tag:'Commerce', t:'Coded shop messages: the code for "today"',
    q:'A shop owner texts coded orders: "ka lo mi" = sell old stock; "mi ra pu" = stock arrives today; "lo ze pu" = sell today only. What is the code for "today"?', biz:'Comparing messages that share a word is how codes are cracked. That is why businesses use proper encryption, not word-for-word codes.'}),
  u3CodeRule('shift1', 'MONEY', 'NPOFZ', 'BANK', {id:'cce1', tag:'Exam', t:'MONEY = NPOFZ: code BANK', q:'If MONEY is coded NPOFZ, how is BANK coded?'}),
  u3CodeRule('sum', 'BANK', '28', 'CASH', {id:'cce2', tag:'Exam', t:'BANK = 28: what is CASH?', q:'If BANK = 28, what is CASH?'}),
];
const ccGen = () => { const g = GEN3.code(), p = g.p; return u3CodeRule(p.rule, p.w1, p.c1, p.w2, {q:g.q}); };

/* ---------- wire the sections into the tabs ---------- */
const U3RN = {odd:RL.odd, syl:RL.syl, blood:RL.blood, code:RL.code};
RL.odd = () => U3RN.odd() + u3Sec('od', 'each property is tested on every item', OD_ITEMS, odGen, odLoad, 'Press Play: each property is tested on every item. A property that two or more items fail is the wrong one; the right one leaves exactly one item out.') + u3Biz([
  ['Spot the entry that breaks the pattern', 'An auditor scanning a ledger looks for the one figure that does not fit: a repeated invoice number, a tax rate that is not 5 % or 18 %, a round amount among exact ones. It is odd man out with real money.'],
  ['Classify accounts correctly', 'Assets, liabilities, incomes and expenses are groups. Machinery shown as stock, or drawings shown as an expense, is the odd item in its group, and it changes the profit.'],
  ['Check digits', 'A GSTIN, a barcode or a bank account number carries a check digit worked out from the other digits. Software tests the rule on every number; the one that fails was typed wrongly.']]);
RL.syl = () => U3RN.syl() + u3Sec('sg', 'statement 1, statement 2, then the conclusions', SG_ITEMS, sgGen, sgLoad, 'Press Play: the empty diagram gets statement 1, then statement 2. Then each conclusion is tested: it follows only if it is true in every diagram the statements allow.') + u3Biz([
  ['Reading contract terms', '"All goods in transit are insured. Some insured goods are perishable." Can the firm say some goods in transit are perishable? No: the perishable goods may all be in the warehouse. Draw it before deciding.'],
  ['Checking a decision against policy', 'Company policies are All / No / Some statements ("No trainee may approve a payment"). A manager checks whether a decision follows from the rules, exactly like a syllogism.'],
  ['Survey claims', '"Some customers are students; all students use UPI" ⇒ some customers use UPI: valid. "Some customers use UPI; some UPI users are students" proves nothing about customers who are students.']]);
RL.blood = () => U3RN.blood() + u3Sec('br', 'walk the chain, one relation at a time', BR_ITEMS, brGen, brLoad, 'Press Play: start at the speaker (generation 0) and move one relation at a time: a parent is one generation up, a child one down, a brother, sister or spouse stays level.') + u3Biz([
  ['Family businesses and HUFs', 'Many Indian businesses are family firms or Hindu Undivided Families. Whether someone is a son, grandson or daughter-in-law decides who is a member, who signs and how property is shared.'],
  ['Nominees and legal heirs', 'Bank accounts, insurance policies and shares ask for a nominee and the relation ("son\'s wife", "father\'s brother"). The relation must be named correctly on the form.'],
  ['Related-party deals', 'Companies must disclose business done with relatives of their directors. Auditors trace these links (spouse, parent, child, brother, sister) exactly like a family chain.']]);
RL.code = () => U3RN.code() + u3Sec('cc', 'find the rule, then apply it letter by letter', CC_ITEMS, ccGen, ccLoad, 'Press Play: the rule is found on the example word first (small numbers are alphabet positions), then applied to the new word one letter at a time.') + u3Biz([
  ['Cost codes on price tags', 'Shopkeepers write the cost price on tags in a letter code, for example a ten-letter word standing for 1 2 3 … 9 0. Staff can see the margin while bargaining; customers cannot.'],
  ['Product and HSN codes', 'Every item on a GST invoice carries an HSN or SAC code, and every stock item an SKU. A code is a rule that turns a description into symbols and back again.'],
  ['Ciphers and OTPs', 'A letter shift (+1, +2) is the oldest secret code and is easy to crack, as this tab shows. Banks protect payments with far stronger mathematics, but the idea of a rule plus a key is the same.']]);
