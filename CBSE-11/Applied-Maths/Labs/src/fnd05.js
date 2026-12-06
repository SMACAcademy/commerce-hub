/* ================= Foundation lab F5 · Sets, Venn & Logic Language =================
   For Class 11 Ch 3 (syllogism), Ch 4 (sets), Ch 5 (relations) and Ch 9 (events are sets); Class 12 Ch 6 (probability:
   "at least one", complements) and Ch 10 (a feasible region is an intersection); Economics Class 11 Ch 3 (classes that are
   mutually exclusive and exhaustive). Built on kit.js + fnd.js + xb.js.
   Every dropdown example, drill item and exam question carries d (the problem in machine form) and res (the claimed
   answer). tests/testF05.py re-solves every d in Python with its own set-expression parser, region solver, relation
   rules, truth tables and syllogism "worlds", and checks res, the printed answer and the typed answers. */
XBTAG.Core = 'Core skills';
const mixQ = t => { const o = shuffle(t.opts.map((x, i) => [x, i])); return {...t, opts:o.map(x => x[0]), a:o.findIndex(x => x[1] === t.a)}; };
const tryM = t => tryIt(mixQ(t));
const RF = LAB.render, AF = LAB.after;
const stat = (label, val, cls = '') => `<div class="stat ${cls}"><span>${label}</span><b>${val}</b></div>`;
const nn = n => typeof n === 'number' && n < 0 ? M + Math.abs(n) : String(n);
const elT = e => typeof e === 'number' ? nn(e) : String(e);
const fmtS = a => a.length ? '{' + a.map(elT).join(', ') + '}' : '∅';
const uniq = a => [...new Set(a)];
const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
const isPrime = n => { if (!Number.isInteger(n) || n < 2) return false; for (let f = 2; f * f <= n; f++) if (n % f === 0) return false; return true; };
const dsum = n => String(Math.abs(n)).split('').reduce((s, c) => s + +c, 0);
const dprod = n => String(Math.abs(n)).split('').reduce((s, c) => s * +c, 1);
const isSq = n => n >= 0 && Number.isInteger(Math.sqrt(n));
const pow2 = n => 2 ** n;
const sampleK = (a, k) => shuffle(a).slice(0, k);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const nI = n => { const s = String(Math.abs(n)); let r = s.length > 3 ? s.slice(-3) : s, h = s.length > 3 ? s.slice(0, -3) : ''; while (h.length > 2){ r = h.slice(-2) + ',' + r; h = h.slice(0, -2); } if (h) r = h + ',' + r; return (n < 0 ? M : '') + r; };
const strip = h => String(h).replace(/<[a-zA-Z\/][^>]*>/g, '');

/* a rule in x (or x and y) written in a JavaScript subset that the Python test also reads */
const RULES = {};
const ruleF = (rule, vars) => RULES[vars + rule] || (RULES[vars + rule] = new Function(...vars, 'prime', 'dsum', 'dprod', 'isSq', 'return (' + rule + ');'));
const runRule = (rule, x) => !!ruleF(rule, ['x'])(x, isPrime, dsum, dprod, isSq);
const runRule2 = (rule, x, y) => !!ruleF(rule, ['x', 'y'])(x, y, isPrime, dsum, dprod, isSq);
const memb = d => d.w ? uniq([...d.w]) : d.pairs ? d.pairs.filter(p => runRule(d.rule, p[1])).map(p => p[0]) : d.cand.filter(x => runRule(d.rule, x));

/* ---------- answer checkers ---------- */
const EMPTYW = /^(∅|φ|ϕ|phi|\{\s*\}|(the )?(empty|null|void)( set)?)$/i;
const chkS = target => v => {
  let s = String(v).trim(); if (!s) return 'blank';
  if (EMPTYW.test(s)) return target.length ? 'no' : 'ok';
  if (!target.length) return 'no';
  s = s.replace(/\{\s*\}/g, '∅').replace(/\bphi\b/gi, '∅');
  return chkSet(target.map(elT))(s);
};
const chkYN = yes => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank';
  const y = /^(y|yes|true|t|holds|correct|valid|follows|consistent|equal|same)\b/.test(s), n = /^(no|n|false|f|not|invalid|incorrect|inconsistent|does not|doesn|unequal|different)\b/.test(s);
  if (y === n) return 'no'; return y === yes ? 'ok' : 'no'; };
const chkW = alts => v => { const s = String(v).trim().toLowerCase().replace(/[.\s]+/g, ' ').replace(/^(a|an|the) /, '').replace(/ set$/, ''); if (!s) return 'blank'; return alts.some(a => s === a) ? 'ok' : 'no'; };
const SYMW = [['∈', /^(∈|in|belongs( to)?|element( of)?|is an element( of)?|e)$/], ['∉', /^(∉|not in|notin|does not belong( to)?|not an element( of)?)$/], ['⊂', /^(⊂|⊆|subset( of)?|is a subset( of)?|c)$/], ['⊄', /^(⊄|⊈|not a subset( of)?|not subset( of)?|not ⊂)$/], ['=', /^(=|equal|equals|is equal to)$/]];
const chkSym = sym => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; const hit = SYMW.find(([, re]) => re.test(s)); return hit && hit[0] === sym ? 'ok' : 'no'; };
const SYLW = {A:/^(a|only i|only 1|i only|1 only|only conclusion i|only first)$/, B:/^(b|only ii|only 2|ii only|2 only|only conclusion ii|only second)$/, C:/^(c|either|either i or ii|either i or ii follows|either one)$/, D:/^(d|neither|neither i nor ii|none|neither follows)$/, E:/^(e|both|both i and ii|both follow|i and ii)$/};
const chkSyl = code => v => { const s = String(v).trim().toLowerCase().replace(/[()]/g, '').replace(/\s+/g, ' ').replace(/\.$/, ''); if (!s) return 'blank'; const lead = String(v).trim().toLowerCase().match(/^\(?([a-e])\)?(\s|\.|$)/); if (lead) return lead[1].toUpperCase() === code ? 'ok' : 'no'; const hit = Object.keys(SYLW).find(k => SYLW[k].test(s)); return hit === code ? 'ok' : 'no'; };
const SYLTXT = {A:'only I follows', B:'only II follows', C:'either I or II follows', D:'neither follows', E:'both follow'};
const chkN = n => v => { const u = parseAns(v); if (!isFinite(u)) return 'blank'; return Math.abs(u - n) < 1e-9 ? 'ok' : 'no'; };

/* ---------- set expressions: A, B, C, U, ∅ with ∪ ∩ − and ′ (∩ binds tighter than ∪ and −; use brackets) ---------- */
function sxNorm(src){
  let s = String(src).replace(/[’'`ʹ′ᶜ]/g, '′').replace(/[−–—\\]/g, '-').replace(/phi/gi, '∅').replace(/[φϕ]|\{\s*\}/g, '∅');
  s = s.replace(/intersection|\band\b|\bcap\b|[∧&]/gi, '∩').replace(/union|\bor\b|\bcup\b|[∨+]/gi, '∪').replace(/\s+/g, '');
  s = s.replace(/[un]/g, c => c === 'u' ? '∪' : '∩').replace(/[abc]/g, c => c.toUpperCase());
  return [...s];
}
function sxParse(src){
  const t = sxNorm(src); let i = 0;
  const expr = () => { let L = term(); while (t[i] === '∪' || t[i] === '-'){ const op = t[i++]; L = {op, L, R:term()}; } return L; };
  const term = () => { let L = post(); while (t[i] === '∩'){ i++; L = {op:'∩', L, R:post()}; } return L; };
  const post = () => { let a = atom(); while (t[i] === '′'){ i++; a = {op:'′', L:a}; } return a; };
  const atom = () => { const c = t[i++]; if (c === '('){ const e = expr(); if (t[i++] !== ')') throw new Error('bracket'); return e; } if (c && 'ABCU∅'.includes(c)) return {n:c}; throw new Error('token ' + c); };
  const e = expr(); if (i !== t.length) throw new Error('extra'); return e;
}
const popc = r => (r & 1) + (r >> 1 & 1) + (r >> 2 & 1);
function sxEvalM(e, k, full, steps){
  if (e.n){ if (e.n === 'U') return full; if (e.n === '∅') return 0; const b = 'ABC'.indexOf(e.n); if (b >= k) throw new Error('set ' + e.n); let m = 0; for (let r = 0; r < 1 << k; r++) if (r >> b & 1) m |= 1 << r; return m; }
  const L = sxEvalM(e.L, k, full, steps); let v;
  if (e.op === '′') v = full & ~L; else { const R = sxEvalM(e.R, k, full, steps); v = e.op === '∪' ? L | R : e.op === '∩' ? L & R : L & ~R; }
  if (steps) steps.push({e, m:v}); return v;
}
/* mask of an expression over k sets: bit r = region r (bit i of r = inside set i); '#1', '#2', '#3' = exactly 1/2/3 sets */
function sxMask(src, k, steps){
  const full = (1 << (1 << k)) - 1;
  if (/^#[0-3]$/.test(src)){ let m = 0; for (let r = 0; r < 1 << k; r++) if (popc(r) === +src[1]) m |= 1 << r; return m; }
  return sxEvalM(sxParse(src), k, full, steps);
}
function sxTxt(e){ if (e.n) return e.n; if (e.op === '′') return (e.L.n ? e.L.n : '(' + sxTxt(e.L) + ')') + '′'; const w = x => x.op && x.op !== '′' ? '(' + sxTxt(x) + ')' : sxTxt(x); return `${w(e.L)} ${e.op === '-' ? '−' : e.op} ${w(e.R)}`; }
const sxShow = (s, names) => String(s).replace(/#1/, 'exactly one').replace(/#2/, 'exactly two').replace(/#3/, 'all three').replace(/[ABC]/g, c => names ? names['ABC'.indexOf(c)] : c).replace(/-/g, '−');
function regOf(x, S, k){ let r = 0; for (let b = 0; b < k; b++) if ((S['ABC'[b]] || []).some(y => y === x)) r |= 1 << b; return r; }
const setByMask = (U, S, k, m) => U.filter(x => m >> regOf(x, S, k) & 1);
const opsAns = d => setByMask(d.U, d.S, d.k, sxMask(d.e, d.k));
/* typed set expression: same region set as the target (and, if asked, no brackets) */
const chkSX = (target, k, nob) => v => { const s = String(v).trim(); if (!s) return 'blank'; let m; try { m = sxMask(s, k); } catch(e){ return 'no'; } if (nob && /[()]/.test(s)) return 'no'; return m === sxMask(target, k) ? 'ok' : 'no'; };
function regName(r, k, nm){ const ins = [], outs = []; for (let i = 0; i < k; i++) (r >> i & 1 ? ins : outs).push(nm[i]);
  if (!ins.length) return k === 2 ? `neither ${nm[0]} nor ${nm[1]}` : 'none of the three'; if (!outs.length) return k === 2 ? `both ${nm[0]} and ${nm[1]}` : 'all three';
  if (ins.length === 1) return `only ${ins[0]}`; return `${ins.join(' and ')}, not ${outs[0]}`; }

/* ---------- the Venn diagram (2 or 3 circles), any set of regions shaded; elements or counts written in ---------- */
const VG = {2:{W:440, H:270, U:[12, 12, 416, 246], C:[[165, 138, 92], [275, 138, 92]], anc:[[402, 40], [118, 138], [322, 138], [220, 138]], lab:[[88, 62, 'end'], [352, 62, 'start']]},
            3:{W:440, H:318, U:[12, 12, 416, 294], C:[[175, 118, 84], [265, 118, 84], [220, 196, 84]], anc:[[402, 40], [130, 96], [310, 96], [220, 80], [220, 252], [160, 182], [280, 182], [220, 148]], lab:[[104, 52, 'end'], [336, 52, 'start'], [292, 290, 'start']]}};
let VID = 0;
function vennSVG(o){
  const k = o.k || 2, G = VG[k], id = 'vn' + (++VID), nm = o.names || ['A', 'B', 'C'].slice(0, k), [ux, uy, uw, uh] = G.U, Cs = G.C.slice(0, k);
  let defs = '', body = '';
  Cs.forEach(([x, y, r], i) => defs += `<clipPath id="${id}c${i}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>`);
  for (let r = 0; r < 1 << k; r++){
    defs += `<mask id="${id}m${r}"><rect x="${ux}" y="${uy}" width="${uw}" height="${uh}" fill="#fff"/>${Cs.map(([x, y, rr], i) => r >> i & 1 ? '' : `<circle cx="${x}" cy="${y}" r="${rr}" fill="#000"/>`).join('')}</mask>`;
    const cls = ['vr'];
    if (o.shade != null && o.shade >> r & 1) cls.push('on');
    if (o.hot != null && o.hot >> r & 1) cls.push('hot');
    if (o.emp != null && o.emp >> r & 1) cls.push('emp');
    if (o.bad != null && o.bad >> r & 1) cls.push('bad');
    let shape = `<rect x="${ux}" y="${uy}" width="${uw}" height="${uh}" mask="url(#${id}m${r})" class="${cls.join(' ')}" data-r="${r}"><title>${regName(r, k, nm)}</title></rect>`;
    for (let i = 0; i < k; i++) if (r >> i & 1) shape = `<g clip-path="url(#${id}c${i})">${shape}</g>`;
    body += shape;
  }
  body += `<rect x="${ux}" y="${uy}" width="${uw}" height="${uh}" class="vu" pointer-events="none"/>` + Cs.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" class="vc vc${i}" pointer-events="none"/>`).join('');
  body += `<text x="${ux + 9}" y="${uy + 22}" class="vl">${o.uLabel || 'U'}</text>` + G.lab.slice(0, k).map(([x, y, a], i) => `<text x="${x}" y="${y}" text-anchor="${a}" class="vl vl${i}">${nm[i]}</text>`).join('');
  if (o.els){ const by = {}; o.els.forEach(([l, r]) => (by[r] = by[r] || []).push(l));
    for (const r in by){ const L = by[r], n = L.length;
      if (+r === 0){ L.forEach((l, i) => { const col = Math.floor(i / 6), j = i % 6; body += `<text x="${col ? 40 : G.W - 36}" y="${G.anc[0][1] + 16 + j * 20}" text-anchor="middle" class="ve">${elT(l)}</text>`; }); continue; }
      const [ax, ay] = G.anc[r], narrow = (k === 2 && +r === 3) || (k === 3 && ![1, 2, 4].includes(+r)), cols = Math.min(n, narrow ? 2 : 3), rows = Math.ceil(n / cols), dy = rows > 4 ? 16 : 19;
      L.forEach((l, i) => { const c = i % cols, q = Math.floor(i / cols); body += `<text x="${ax + (c - (cols - 1) / 2) * (narrow ? 24 : 28)}" y="${ay + (q - (rows - 1) / 2) * dy + 5}" text-anchor="middle" class="ve">${elT(l)}</text>`; }); } }
  if (o.nums) for (const r in o.nums){ const [ax, ay] = G.anc[r]; body += `<text x="${+r === 0 ? G.W - 40 : ax}" y="${+r === 0 ? uy + uh - 14 : ay + 7}" text-anchor="middle" class="vn ${String(o.nums[r]).length > 5 ? 'sm' : ''} ${(o.numCls || {})[r] || ''}">${o.nums[r]}</text>`; }
  if (o.dots) for (let r = 1; r < 1 << k; r++) if (o.dots >> r & 1){ const [ax, ay] = G.anc[r]; body += `<text x="${ax}" y="${ay + 7}" text-anchor="middle" class="vdot">×</text>`; }
  return `<svg class="venn${o.click ? ' click' : ''}" viewBox="0 0 ${G.W} ${G.H}" role="img" aria-label="${o.aria || 'Venn diagram'}"><defs>${defs}</defs>${body}</svg>`;
}

/* ---------- counting with a Venn diagram: facts [[expr, value, label]] → region values, solved the book's way
   (one region at a time: always use a fact with exactly one unknown region; else the difference of two facts) ---------- */
function cntSolve(k, facts, nm){
  const N = 1 << k, val = Array(N).fill(null), steps = [];
  const eqs = facts.map(([e, v, lab]) => ({m:sxMask(e, k), v, lab:lab || `n(${sxShow(e, nm)})`}));
  const unk = m => { const u = []; for (let r = 0; r < N; r++) if (m >> r & 1 && val[r] == null) u.push(r); return u; };
  const kn = m => { const p = []; for (let r = 0; r < N; r++) if (m >> r & 1 && val[r] != null) p.push(val[r]); return p; };
  const minus = p => p.length ? ` − ${p.length > 1 ? '(' + p.map(nI).join(' + ') + ')' : nI(p[0])}` : '';
  for (let guard = 0; guard < 30 && val.some(x => x == null); guard++){
    let hit = null;
    for (const q of eqs){ const u = unk(q.m); if (u.length === 1){ hit = {r:u[0], m:q.m, p:kn(q.m), v:q.v, lab:`${q.lab} = ${nI(q.v)}`, used:q.m}; break; } }
    if (!hit) outer: for (const a of eqs) for (const b of eqs){ if (a === b || (b.m & ~a.m)) continue; const m = a.m & ~b.m, u = unk(m); if (u.length === 1){ hit = {r:u[0], m, p:kn(m), v:a.v - b.v, lab:`${a.lab} − ${b.lab} = ${nI(a.v)} − ${nI(b.v)} = ${nI(a.v - b.v)}`, used:m}; break outer; } }
    if (!hit) break;
    const x = hit.v - hit.p.reduce((s, y) => s + y, 0); val[hit.r] = x;
    steps.push({r:hit.r, used:hit.used, txt:`${hit.lab}, so ${regName(hit.r, k, nm)} = ${nI(hit.v)}${minus(hit.p)} = <b>${nI(x)}</b>.`});
  }
  return {val, steps, ok:val.every(x => x != null)};
}
const maskSum = (val, m) => val.reduce((s, x, r) => s + (m >> r & 1 ? x : 0), 0);
const maskParts = (val, m) => val.map((x, r) => m >> r & 1 ? x : null).filter(x => x != null);
/* a counting example: steps written by the solver; d keeps the facts, so the test re-solves them */
function cntItem(t, tag, k, nm, facts, ask, q, biz, more = {}){
  const S = cntSolve(k, facts, nm), res = ask.map(([e]) => maskSum(S.val, sxMask(e, k)));
  const steps = [`Draw ${k === 2 ? 'two' : 'three'} circles (${nm.join(', ')}) inside U. Fill the ${1 << k} regions one at a time, always from a fact with just one unknown region.`, ...(more.pre || []), ...S.steps.map(s => s.txt),
    ...ask.map(([e, lab], i) => { const p = maskParts(S.val, sxMask(e, k)); return `${lab} = ${p.length > 1 ? p.map(nI).join(' + ') + ' = ' : ''}<b>${nI(res[i])}</b>`; }),
    ...(more.post || []), `Answer: ${more.ansTxt || ask.map(([, lab], i) => `${lab} = <b>${nI(res[i])}</b>`).join('; ')}`];
  return {t, tag, q, steps, biz, d:Object.assign({kind:'cnt', k, nm, facts:facts.map(f => f.slice(0, 2)), ask:ask.map(a => a[0])}, more.chk ? {chk:more.chk} : {}), res, sol:S};
}

/* ---------- logic: p, q, r with ¬ ∧ ∨ → ↔ ⊕ ---------- */
function lgParse(src){
  const s = String(src).replace(/<->|⇔|\biff\b/g, '↔').replace(/->|⇒|\bimplies\b/g, '→').replace(/\bnot\b|~|!/g, '¬').replace(/\band\b|&|\^/g, '∧').replace(/\bor\b|\|/g, '∨').replace(/\bxor\b/g, '⊕').replace(/\s+/g, '');
  const t = [...s]; let i = 0;
  const bic = () => { let L = imp(); while (t[i] === '↔'){ i++; L = {op:'↔', L, R:imp()}; } return L; };
  const imp = () => { const L = dis(); if (t[i] === '→'){ i++; return {op:'→', L, R:imp()}; } return L; };
  const dis = () => { let L = con(); while (t[i] === '∨' || t[i] === '⊕'){ const op = t[i++]; L = {op, L, R:con()}; } return L; };
  const con = () => { let L = neg(); while (t[i] === '∧'){ i++; L = {op:'∧', L, R:neg()}; } return L; };
  const neg = () => { if (t[i] === '¬'){ i++; return {op:'¬', L:neg()}; } return atom(); };
  const atom = () => { const c = t[i++]; if (c === '('){ const e = bic(); if (t[i++] !== ')') throw new Error('bracket'); return e; } if (c && 'pqrTF'.includes(c)) return {n:c}; throw new Error('token ' + c); };
  const e = bic(); if (i !== t.length) throw new Error('extra'); return e;
}
function lgEval(e, v){ if (e.n) return e.n === 'T' ? true : e.n === 'F' ? false : !!v[e.n]; const a = lgEval(e.L, v); if (e.op === '¬') return !a; const b = lgEval(e.R, v); return e.op === '∧' ? a && b : e.op === '∨' ? a || b : e.op === '⊕' ? a !== b : e.op === '→' ? !a || b : a === b; }
const ROWS2 = [[true, true], [true, false], [false, true], [false, false]];
const lgCol = src => { const e = lgParse(src); return ROWS2.map(([p, q]) => lgEval(e, {p, q})); };
const lgSame = (a, b) => lgCol(a).every((x, i) => x === lgCol(b)[i]);
const TF = b => b ? 'T' : 'F';
const lgMask = src => ROWS2.reduce((m, [p, q], i) => m | (lgCol(src)[i] ? 1 << ((p ? 1 : 0) | (q ? 2 : 0)) : 0), 0);   // the Venn regions where it is true (p = in A, q = in B)

/* ---------- All / some / no: "worlds" = which inner regions of the term circles have members (every term non-empty) ---------- */
function worlds(k){ const R = (1 << k) - 1, out = [];
  for (let w = 0; w < 1 << R; w++){ let ok = true; for (let i = 0; i < k && ok; i++){ let has = false; for (let r = 1; r <= R; r++) if (r >> i & 1 && w >> (r - 1) & 1) has = true; ok = has; } if (ok) out.push(w); }
  return out; }
function stTrue(st, w, k){ const [f, i, j] = st, R = (1 << k) - 1; let ij = false, inj = false;
  for (let r = 1; r <= R; r++){ if (!(w >> (r - 1) & 1)) continue; const a = r >> i & 1, b = r >> j & 1; if (a && b) ij = true; if (a && !b) inj = true; }
  return f === 'all' ? !inj : f === 'no' ? !ij : f === 'some' ? ij : f === 'somenot' ? inj : null; }
const okWorlds = (k, prem) => worlds(k).filter(w => prem.every(s => stTrue(s, w, k)));
const follows = (W, c, k) => c[3] === 'can' ? W.some(w => stTrue(c, w, k)) : W.length > 0 && W.every(w => stTrue(c, w, k));
function sylCode(k, prem, c1, c2){ const W = okWorlds(k, prem), f1 = follows(W, c1, k), f2 = follows(W, c2, k);
  if (f1 && f2) return 'E'; if (f1) return 'A'; if (f2) return 'B';
  if (c1[3] !== 'can' && c2[3] !== 'can' && W.every(w => stTrue(c1, w, k) || stTrue(c2, w, k))) return 'C'; return 'D'; }
/* terms: [plural, singular]; statement text the way the book writes it */
const tP = (T, i) => T[i][0], tS = (T, i) => T[i][1] || T[i][0];
function stTxt(st, T){ const [f, i, j, can] = st;
  if (can) return f === 'all' ? `All ${tP(T, i)} can be ${tP(T, j)}.` : f === 'some' ? `Some ${tP(T, i)} can be ${tP(T, j)}.` : f === 'no' ? `It is possible that no ${tS(T, i)} is ${tS(T, j)}.` : `Some ${tP(T, i)} can be non-${tP(T, j)}.`;
  return f === 'all' ? `All ${tP(T, i)} are ${tP(T, j)}.` : f === 'no' ? `No ${tS(T, i)} is ${tS(T, j)}.` : f === 'some' ? `Some ${tP(T, i)} are ${tP(T, j)}.` : `Some ${tP(T, i)} are not ${tP(T, j)}.`; }
/* convert a world on k terms into the regions of a Venn picture (region index r ↔ bit r−1 of w) */
const wDots = w => { let m = 0; for (let r = 1; r < 8; r++) if (w >> (r - 1) & 1) m |= 1 << r; return m; };
const wEmp = (w, k) => { let m = 0; for (let r = 1; r < 1 << k; r++) if (!(w >> (r - 1) & 1)) m |= 1 << r; return m; };
/* two-term pictures: overlap, S inside P, P inside S, S = P, disjoint */
function pic2(w, T, opt = {}){
  const a = w & 1, b = w >> 1 & 1, ab = w >> 2 & 1, S = tP(T, 0), P = tP(T, 1);
  let c1, c2, kind;
  if (!ab){ kind = 'separate'; c1 = [120, 100, 62]; c2 = [300, 100, 62]; }
  else if (a && b){ kind = 'overlap'; c1 = [170, 100, 70]; c2 = [262, 100, 70]; }
  else if (!a && b){ kind = 'inside'; c1 = [200, 108, 44]; c2 = [215, 100, 84]; }
  else if (a && !b){ kind = 'contains'; c1 = [215, 100, 84]; c2 = [200, 108, 44]; }
  else { kind = 'same'; c1 = [215, 100, 76]; c2 = [215, 100, 76]; }
  const cap = {separate:`no ${S} are ${P}`, overlap:`some ${S} are ${P}, some are not`, inside:`all ${S} are ${P}`, contains:`all ${P} are ${S}`, same:`${S} and ${P} are the same set`}[kind];
  return `<svg class="venn pic2" viewBox="0 0 430 200" role="img" aria-label="${cap}"><rect x="6" y="6" width="418" height="188" class="vu"/>
   <circle cx="${c2[0]}" cy="${c2[1]}" r="${c2[2]}" class="vc vc1" style="fill:color-mix(in srgb,var(--a2) 10%,transparent)"/><circle cx="${c1[0]}" cy="${c1[1]}" r="${c1[2]}" class="vc vc0" style="fill:color-mix(in srgb,var(--a1) 10%,transparent)"/>
   ${kind === 'same' ? `<text x="215" y="104" text-anchor="middle" class="vl">${S} = ${P}</text>` : `<text x="${kind === 'overlap' ? c1[0] - 32 : c1[0]}" y="${kind === 'contains' ? c1[1] - c1[2] + 22 : c1[1] + 5}" text-anchor="middle" class="vl vl0">${S}</text><text x="${kind === 'overlap' ? c2[0] + 32 : c2[0]}" y="${kind === 'inside' ? c2[1] - c2[2] + 22 : c2[1] + 5}" text-anchor="middle" class="vl vl1">${P}</text>`}
   ${opt.mark ? `<text x="215" y="190" text-anchor="middle" class="note2">${opt.mark}</text>` : ''}</svg><p class="note" style="text-align:center;margin:2px 0 0">${cap}</p>`;
}

/* lab-only styles */
document.head.insertAdjacentHTML('beforeend', `<style>
.venn{width:100%;max-width:470px;height:auto;display:block;margin:0 auto}
.venn .vr{fill:transparent}
.venn .vr.on{fill:color-mix(in srgb,var(--a1) 34%,transparent)}
.venn .vr.hot{fill:color-mix(in srgb,var(--a3) 26%,transparent)}
.venn .vr.on.hot{fill:color-mix(in srgb,var(--a1) 52%,transparent)}
.venn .vr.emp{fill:color-mix(in srgb,var(--muted) 38%,transparent)}
.venn .vr.bad{fill:color-mix(in srgb,var(--neg) 30%,transparent)}
.venn.click .vr{cursor:pointer}.venn.click .vr:hover{fill:color-mix(in srgb,var(--accent) 16%,transparent)}.venn.click .vr.on:hover{fill:color-mix(in srgb,var(--a1) 45%,transparent)}
.venn .vu{fill:none;stroke:var(--ink);stroke-width:1.6}
.venn .vc{fill:none;stroke-width:2.6}.venn .vc0{stroke:var(--a1)}.venn .vc1{stroke:var(--a2)}.venn .vc2{stroke:var(--a3)}
.venn text{font-family:var(--f-body);fill:var(--ink)}.venn .vl{font-weight:700;font-size:18px}.venn .vl0{fill:var(--a1)}.venn .vl1{fill:var(--a2)}.venn .vl2{fill:var(--a3)}
.venn .ve{font-size:14px;font-weight:600;font-family:var(--f-mono)}.venn .vn{font-size:20px;font-weight:700;font-family:var(--f-mono)}
.venn .vn.sm{font-size:15px}.venn .vn.bad{fill:var(--neg)}.venn .vn.new{fill:var(--a3)}.venn .vn.dim{fill:var(--muted);font-size:16px}.venn .vdot{font-size:20px;font-weight:700;fill:var(--ink)}.venn .note2{font-size:13px;fill:var(--muted)}
.pic2{max-width:430px}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chip{border:1px solid var(--line);border-radius:999px;padding:3px 10px;font-family:var(--f-mono);font-size:13.5px;background:var(--paper);white-space:nowrap}
.chip.in{border-color:var(--pos);background:var(--pos-soft)}.chip.out{opacity:.5;text-decoration:line-through}.chip.cur{outline:2px solid var(--a3);outline-offset:1px}.chip.dup{border-style:dashed;opacity:.65}
.chip.hl{border-color:var(--a1);background:color-mix(in srgb,var(--a1) 14%,var(--paper))}
.setbox{border:1px dashed var(--line);border-radius:10px;padding:10px 12px;font-family:var(--f-mono);font-size:15px;min-height:46px;overflow-wrap:anywhere;background:var(--paper)}
.tt{border-collapse:collapse;font-family:var(--f-mono);font-size:14px;margin:0 auto}
.tt td,.tt th{border:1px solid var(--line);padding:4px 9px;text-align:center}
.tt th{font-family:var(--f-body);font-size:13px}
.tt tr.hot td{background:color-mix(in srgb,var(--a3) 14%,transparent)}.tt tr.dim td{opacity:.28}
.tt td.T{color:var(--pos);font-weight:700}.tt td.F{color:var(--neg);font-weight:700}.tt td.sh{background:color-mix(in srgb,var(--a1) 16%,transparent)}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start}
.two>*{min-width:0}
@media (max-width:700px){.two{grid-template-columns:minmax(0,1fr)}}
.figbox svg{width:100%;height:auto;max-width:520px;display:block;margin:0 auto}
.steplist{margin:6px 0 0;padding-left:20px;font-family:var(--f-mono);font-size:13.5px}
.steplist li{margin:2px 0;overflow-wrap:anywhere}.steplist li.cur{color:var(--a1);font-weight:600}
.verdict{font-size:15px;margin-top:8px}
.pset{display:grid;grid-template-columns:auto auto minmax(0,1fr);gap:2px 10px;font-family:var(--f-mono);font-size:13.5px;align-items:center}
.pset .sw{display:inline-flex;gap:3px}.pset .sw i{width:15px;height:15px;border-radius:4px;border:1px solid var(--line);display:inline-block}.pset .sw i.on{background:var(--a2);border-color:var(--a2)}
.pset .row{display:contents}.pset .row.dim>*{opacity:.25}.pset .row.new>*{color:var(--a1);font-weight:700}
.game{display:flex;flex-direction:column;gap:8px}
</style>`);

/* ---------- item builders: the answer is always computed here, never typed in by hand ---------- */
const I = (t, tag, d, res, q, steps, biz) => ({t, tag, d, res, q, steps, biz});
const isAns = s => /^Answer:/.test(strip(s));
const fin = (steps, ans) => steps.length && isAns(steps[steps.length - 1]) ? steps : [...steps, 'Answer: ' + ans];
/* roster: d = {cand, rule} (numbers tested against a rule) or {w} (letters / items written once each); ask 'n' = how many */
function rosItem(t, tag, d, q, pre, biz){
  d = Object.assign({kind:'roster'}, d); const s = memb(d), res = d.ask === 'n' ? s.length : s;
  return I(t, tag, d, res, q, fin(pre, d.ask === 'n' ? `${fmtS(s)}, so n = <b>${s.length}</b>` : `<b>${fmtS(s)}</b>`), biz);
}
/* power set: d = {S, ask} ask all | proper | ne (non-empty) | pne (proper, non-empty) | with (subsets containing d.x) | size (exactly d.r elements) | list */
const subsetsOf = S => { const out = []; for (let m = 0; m < 1 << S.length; m++) out.push(S.filter((x, i) => m >> i & 1)); return out; };
const powKeep = d => sub => d.ask === 'proper' ? sub.length < d.S.length : d.ask === 'ne' ? sub.length > 0 : d.ask === 'pne' ? sub.length > 0 && sub.length < d.S.length : d.ask === 'with' ? sub.includes(d.x) : d.ask === 'size' ? sub.length === d.r : true;
const powAns = d => { const subs = subsetsOf(d.S).filter(powKeep(d)); return d.ask === 'list' ? subs.map(fmtS) : subs.length; };
const POWF = {all:n => `2<sup>${n}</sup>`, proper:n => `2<sup>${n}</sup> − 1`, ne:n => `2<sup>${n}</sup> − 1`, pne:n => `2<sup>${n}</sup> − 2`, with:n => `2<sup>${n - 1}</sup>`};
function powItem(t, tag, d, q, pre, biz){
  d = Object.assign({kind:'pow'}, d); const res = powAns(d), n = d.S.length;
  const tail = d.ask === 'list' ? `P(A) = <b>{${res.join(', ')}}</b> (${res.length} subsets)` : `${POWF[d.ask] ? POWF[d.ask](n) + ' = ' : ''}<b>${res}</b>`;
  return I(t, tag, d, res, q, fin(pre, tail), biz);
}
/* a problem checked by a short Python expression in the test (d.py); res is what the lab claims */
const pyItem = (t, tag, py, res, q, steps, biz, more = {}) => I(t, tag, Object.assign({kind:'py', py}, more), res, q, steps, biz);

/* =========================================================================================
   0 · START
   ========================================================================================= */
RF.start = () => `
<section class="panel">
 <div class="eyebrow">Foundation lab · Class 11 Ch 3, 4, 5, 9 · Class 12 Ch 6, 10 · Economics (classes of data)</div>
 <h2>Groups, overlaps and the words that link them</h2>
 <p class="lede">A <b>set</b> is a well-defined group. A <b>Venn diagram</b> shows how groups overlap. The little words <b>and, or, not, all, some, no, if–then</b> are the same ideas in plain English. Three real moments where they matter:</p>
 <div class="story">
  <div><span class="k">CLASS 11 · CH 4</span><b>200 customers: 150 pay by UPI, 90 by card.</b><span> Adding gives 240, more than 200 people. The 40 extra were counted twice: they use <i>both</i>. n(A ∪ B) = n(A) + n(B) − n(A ∩ B) puts it right.</span><span class="note">Tool: Section 5 (counting with two sets).</span></div>
  <div><span class="k">CLASS 11 · CH 3</span><b>"All premium customers get free delivery. Some free-delivery orders are late."</b><span> Does "some premium orders are late" follow? It feels right, but a Venn diagram shows the late orders may all be non-premium: it does <b>not</b> follow.</span><span class="note">Tool: Section 12 (syllogisms).</span></div>
  <div><span class="k">CLASS 11 · CH 5 · CLASS 12</span><b>3 sizes × 4 colours = 12 product codes.</b><span> Every (size, colour) pair is an <b>ordered pair</b>; the catalogue is the Cartesian product A × B. A rule that links some of them (which pairs are in stock) is a <b>relation</b>.</span><span class="note">Tool: Sections 7–8 (A × B, relations).</span></div>
 </div>
 ${bigIdea('Every idea here is about <b>membership</b>: for each object, is it in or out? ∩ means "in both" (and), ∪ means "in at least one" (or), ′ means "not in" (not). A Venn diagram turns these into regions you can shade and count, and the same pictures decide which conclusions follow in logical reasoning.')}
</section>
<section class="panel"><h3>How this lab works</h3><ol class="clean" style="list-style:decimal">
 <li>Every section has an <b>animation</b>: press ▶ Play (or drag the slider) and watch the set being built, shaded or counted.</li>
 <li>Under it, an <b>example dropdown</b>: book examples, core skills, <b>commerce scenarios</b>, exam-style ones and new generated ones. Pick one, it loads into the animation, and its solution opens one step at a time.</li>
 <li>Answer the <b>Try it</b> questions before you look, then do the endless <b>drill</b> (a streak of 5 puts a ★ in the menu).</li>
 <li>Finish with the <b>Exam questions</b> and the <b>Quiz</b>. Section 13 shows where each idea is used in your chapters.</li></ol></section>
<section class="panel"><h3>Readiness check: where should you start?</h3>${readyBox()}</section>
<section class="panel"><h3>Your progress</h3><p class="note">Saved in this browser. Click a card to open the section.</p>${progressCards()}</section>`;

/* =========================================================================================
   1 · SET LANGUAGE: roster, set-builder, ∈
   ========================================================================================= */
function langScene(it, t){
  const d = it.d, word = d.w != null, cands = word ? [...d.w] : d.pairs || d.cand, n = cands.length, k = Math.min(n, Math.floor(t * (n + 0.999)));
  const val = x => d.pairs ? x[1] : x, nm = x => d.pairs ? x[0] : x, lab = x => d.pairs ? `${x[0]} ${x[1]}` : elT(x);
  const seen = [], chips = cands.map((x, i) => { let cls = '';
    if (i < k){ if (word){ cls = seen.includes(x) ? 'dup' : 'in'; if (!seen.includes(x)) seen.push(x); } else { const ok = runRule(d.rule, val(x)); cls = ok ? 'in' : 'out'; if (ok) seen.push(nm(x)); } }
    if (i === k - 1) cls += ' cur'; return `<span class="chip ${cls}">${lab(x)}</span>`; }).join('');
  const cur = k ? cands[k - 1] : null, inNow = k && (word ? !cands.slice(0, k - 1).includes(cur) : runRule(d.rule, val(cur)));
  const line = !k ? 'Press ▶ Play: each candidate is tested in turn.' : word ? `“${elT(cur)}”: ${inNow ? 'not written yet → write it once' : 'already in the set → skip it (a set never repeats an element)'}` : `${lab(cur)}: ${inNow ? 'satisfies the rule ⇒ ' + elT(nm(cur)) + ' ∈ A' : 'fails the rule ⇒ ' + elT(nm(cur)) + ' ∉ A'}`;
  $('#lgG').innerHTML = `<div class="lbl" style="margin-bottom:6px">${word ? 'Items, in order' : 'Candidates tested against the rule' + (d.desc ? ': ' + d.desc : '')}</div><div class="chips" style="${n > 40 ? 'font-size:11px;gap:4px' : ''}">${chips}</div>`;
  $('#lgR').innerHTML = `<div class="setbox">A = ${seen.length ? '{' + seen.map(elT).join(', ') + (k < n ? ', …' : '') + '}' : k < n ? '{ …' : '∅'}</div>
   <p class="note" style="margin:6px 0">${line}</p><div class="stats-row">${stat('tested', `${k} / ${n}`)}${stat('in A so far', seen.length, 'a2')}${stat(word ? 'repeats skipped' : 'left out', k - seen.length, 'a3')}</div>`;
}
const LG_ITEMS = () => [
  rosItem('Letters of MATHEMATICS', 'Book', {w:'MATHEMATICS'}, 'Write the set of letters of the word MATHEMATICS in roster form.',
    ['Read the letters in order: M, A, T, H, E, M, A, T, I, C, S.', 'Write each letter once; the second M, A and T are not new elements.']),
  rosItem('Letters of STATISTICS', 'Book', {w:'STATISTICS'}, 'Write the set of letters of STATISTICS in roster form, and find its cardinal number.',
    ['S, T, A, T, I, S, T, I, C, S: ten letters but many repeats.', 'Keep the first appearance of each: S, T, A, I, C.', 'n(A) = number of distinct elements = 5.']),
  rosItem('Letters of ARITHMETIC', 'Book', {w:'ARITHMETIC'}, 'Write the set of letters of ARITHMETIC in roster form.', ['A, R, I, T, H, M, E, T, I, C: drop the repeated T and I.']),
  rosItem('Two-digit numbers, digit product 12', 'Book', {cand:range(10, 99), rule:'dprod(x) === 12', desc:'product of digits = 12'}, 'Write {x : x is a two-digit number whose digits multiply to 12} in roster form.',
    ['12 = 2 × 6 = 3 × 4 = 4 × 3 = 6 × 2 (1 × 12 is not two single digits).', 'So the numbers are 26, 34, 43, 62.']),
  rosItem('Solutions of x² − 4 = 0', 'Book', {cand:range(-6, 6), rule:'x * x - 4 === 0', desc:'x² − 4 = 0'}, 'Write {x : x² − 4 = 0} in roster form.', ['x² = 4, so x = 2 or x = −2.']),
  rosItem('Integers with −4 < x ≤ 6', 'Book', {cand:range(-6, 8), rule:'x > -4 && x <= 6', desc:'−4 < x ≤ 6'}, 'Write {x : x ∈ Z, −4 < x ≤ 6} in roster form.', ['−4 is left out (strict <); 6 is kept (≤).']),
  rosItem('Whole numbers less than 5', 'Book', {cand:range(-2, 7), rule:'x >= 0 && x < 5', desc:'whole number, x < 5'}, 'Write the set of whole numbers less than 5 in roster form.',
    ['Whole numbers start at 0: W = {0, 1, 2, 3, …}.', 'Those less than 5 are 0, 1, 2, 3, 4. (The book key prints {1, 2, 3, 4}, which misses 0.)']),
  rosItem('Two-digit numbers, digit sum 6', 'Book', {cand:range(10, 99), rule:'dsum(x) === 6', desc:'sum of digits = 6'}, 'Write the set of two-digit numbers whose digits add up to 6.', ['Tens digit 1 to 6, units digit = 6 − tens digit: 15, 24, 33, 42, 51, 60.']),
  rosItem('Primes below 20', 'Core', {cand:range(1, 20), rule:'prime(x) && x < 20', desc:'prime, x < 20'}, 'Write {x : x is a prime number, x < 20} in roster form.', ['1 is not prime. Test 2 to 19: keep the numbers with exactly two factors.']),
  rosItem('Factors of 24: how many?', 'Core', {cand:range(1, 24), rule:'24 % x === 0', desc:'x divides 24', ask:'n'}, 'A = {x ∈ N : x is a factor of 24}. Find n(A).', ['Pair the factors: 1 × 24, 2 × 12, 3 × 8, 4 × 6.']),
  rosItem('Perfect squares up to 36', 'Core', {cand:range(1, 40), rule:'isSq(x) && x <= 36', desc:'x = n², x ≤ 36'}, 'Write {x : x = n², n ∈ N, n ≤ 6} in roster form.', ['n = 1, 2, 3, 4, 5, 6 give 1, 4, 9, 16, 25, 36.']),
  rosItem('Distinct products in a billing log', 'Commerce', {w:['Tea', 'Rice', 'Tea', 'Oil', 'Sugar', 'Rice', 'Tea', 'Dal', 'Oil'], ask:'n'}, 'A shop’s billing log for one hour reads: Tea, Rice, Tea, Oil, Sugar, Rice, Tea, Dal, Oil. How many different products were sold (the cardinal number of the set of products)?',
    ['Nine lines in the log, but a set lists each product once.', 'Products: Tea, Rice, Oil, Sugar, Dal.'], 'A billing log is a <b>list</b> (repeats allowed); the product catalogue is a <b>set</b> (each item once). Counting distinct customers or SKUs, the "unique count" in a spreadsheet, is finding the cardinal number of a set.'),
  rosItem('Coupon bills: multiples of 15', 'Commerce', {cand:range(1, 100), rule:'x % 15 === 0', desc:'bill number is a multiple of 15', ask:'n'}, 'A shop gives a lucky coupon on every bill whose number is a multiple of 15. Bills 1 to 100 were issued today. How many coupons were given?',
    ['The rule decides every bill clearly, so this is a well-defined set: {15, 30, 45, 60, 75, 90}.'], 'A filter in a spreadsheet or database (“bill no. is a multiple of 15”) is set-builder form: {x : rule}. The filtered rows are the roster.'),
  rosItem('Loan applicants with score ≥ 750', 'Commerce', {pairs:[['Asha', 782], ['Bala', 701], ['Dev', 755], ['Ema', 649], ['Ira', 800]], rule:'x >= 750', desc:'score ≥ 750'}, 'Credit scores: Asha 782, Bala 701, Dev 755, Ema 649, Ira 800. Write A = {x : x is an applicant with score ≥ 750} in roster form.',
    ['Test each applicant: 782 ✓, 701 ✗, 755 ✓, 649 ✗, 800 ✓.'], '“Score ≥ 750” is well-defined, so the approved list is a set. “Good customers” is not well-defined: two officers could disagree. Every business rule must be written as a clear test.')];
RF.lang = () => `
<section class="panel">${secHead('lang', 'A set is a well-defined collection: for every object you can say clearly “in” or “out”. Watch the rule decide, one candidate at a time.')}
 ${bigIdea('Two ways to write a set: <b>roster</b> lists the elements once each, {2, 3, 5, 7}; <b>set-builder</b> gives the rule, {x : x is prime, x &lt; 10}. x ∈ A means “x is an element of A”; x ∉ A means it is not. Order does not matter and repeats are not counted. n(A) is the number of distinct elements.')}
 ${player('lg', 'test each candidate')}
 <div class="two"><div id="lgG"></div><div id="lgR"></div></div>
 ${xbox('lg', {items:LG_ITEMS, gen:() => drillNext('lang'), load:it => playLoop('lg', 5, t => langScene(it, t), 1)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('A filter is set-builder form', 'Excel’s filter “amount ≥ ₹10,000 and region = South” is {x : x is an invoice with amount ≥ 10,000 and region South}. The rows that survive are the roster.')}
 ${bizCard('Unique count = cardinal number', '1,240 orders came from 860 different customers: the order list has repeats, the customer set does not. n(customers) = 860 is what loyalty and CAC reports use.')}
 ${bizCard('Well-defined, or not a set', '“Customers who bought in March” is a set. “Our best customers” is not, until you define best (say, spend ≥ ₹50,000 a year). Every audit and reward rule needs a clear test.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'Which of these is a set?', opts:['The months of the year beginning with J', 'The most talented singers of India', 'The five best shops in Chennai', 'Some big numbers'], a:0, why:'January, June, July: a clear test. The others depend on opinion, so they are not well-defined.'})}
 ${tryM({q:'A = {1, 2, {3, 4}, 5}. Which statement is true?', opts:['{3, 4} ∈ A', '3 ∈ A', '{3, 4} ⊂ A', 'n(A) = 5'], a:0, why:'{3, 4} is one element of A. 3 alone is not an element, and n(A) = 4: 1, 2, {3, 4}, 5.'})}
 ${tryM({q:'n({a, b, a, c, b}) =', opts:['3', '5', '2', '4'], a:0, why:'The distinct elements are a, b, c.'})}
 ${drillBox('lang')}
 ${traps(['Writing a repeated element twice: the set of letters of BANANA is {B, A, N}, n = 3.', 'Whole numbers start at 0, natural numbers at 1.', '{a} ∈ A and a ∈ A are different claims: check what the elements of A actually are.', '“−4 &lt; x” leaves −4 out; “x ≤ 6” keeps 6.'])}</section>`;

/* =========================================================================================
   2 · SUBSETS & POWER SET
   ========================================================================================= */
function powScene(it, t){
  const d = it.d, S = d.S || [], n = S.length, all = subsetsOf(S).sort((a, b) => a.length - b.length), N = all.length, show = Math.min(N, 16), k = Math.min(show, Math.floor(t * (show + 0.999)));
  const keep = d.kind === 'pow' ? powKeep(d) : () => true, label = S.length ? fmtS(S) : '∅';
  const rows = all.slice(0, show).map((sub, i) => { if (i >= k) return ''; const on = keep(sub);
    return `<div class="row ${on ? '' : 'dim'} ${i === k - 1 ? 'new' : ''}"><span class="sw">${S.map(x => `<i class="${sub.includes(x) ? 'on' : ''}" title="${elT(x)}"></i>`).join('')}${n ? '' : '<i></i>'}</span><span>${fmtS(sub)}</span><span class="lbl">${sub.length} el.</span></div>`; }).join('');
  const cnt = all.slice(0, k).filter(keep).length;
  $('#pwG').innerHTML = `<div class="lbl" style="margin-bottom:6px">A = ${label}: one switch per element (on = in the subset)</div><div class="pset">${rows}</div>${N > show && k === show ? `<p class="note">… and ${N - show} more subsets (each extra element doubles the list).</p>` : ''}`;
  $('#pwR').innerHTML = `<div class="stats-row">${stat('n(A)', n)}${stat('subsets so far', `${k} / ${N}`, 'a2')}${stat('counted for this question', d.kind === 'pow' && d.ask !== 'all' && d.ask !== 'list' ? cnt + (N > show ? '+' : '') : '—', 'a3')}${stat('n(P(A)) = 2ⁿ', N)}</div>
   <p class="note" style="margin:6px 0 0">${k < show ? 'Each element is either in or out: 2 choices each, so 2 × 2 × … = 2ⁿ subsets.' : `Every subset of a ${n}-element set: ${N}. Proper subsets (all except A itself): ${N - 1}. ∅ is a subset of every set.`}</p>`;
}
const PW_ITEMS = () => [
  powItem('P({1, 2, 3}): list all subsets', 'Book', {S:[1, 2, 3], ask:'list'}, 'Write the power set of A = {1, 2, 3}.', ['n(A) = 3, so there are 2³ = 8 subsets.', 'Size 0: ∅. Size 1: {1}, {2}, {3}. Size 2: {1, 2}, {1, 3}, {2, 3}. Size 3: {1, 2, 3}.']),
  powItem('P(∅) has one element', 'Book', {S:[], ask:'all'}, 'A = ∅. Find n(P(A)).', ['∅ has 0 elements, so it has 2⁰ = 1 subset: ∅ itself.', 'P(∅) = {∅}, a set with one element. (The book key prints 0; that is wrong: {∅} is not empty.)']),
  powItem('P(P(∅)) has two elements', 'Book', {S:['∅'], ask:'list'}, 'Find P(P(∅)).', ['P(∅) = {∅}, a set with one element (the element is ∅).', 'A one-element set has 2¹ = 2 subsets: ∅ and {∅}.']),
  powItem('4 elements: how many subsets?', 'Book', {S:['a', 'b', 'c', 'd'], ask:'all'}, 'A set has 4 elements. How many subsets does it have?', ['Each element: in or out, 2 ways.', '2 × 2 × 2 × 2']),
  powItem('5 elements: proper subsets', 'Book', {S:[1, 2, 3, 4, 5], ask:'proper'}, 'A = {1, 2, 3, 4, 5}. How many proper subsets does A have?', ['All subsets: 2⁵ = 32.', 'A proper subset is any subset except A itself: 32 − 1.']),
  pyItem('2ᵐ − 2ⁿ = 56: find m and n', 'Book', '[[m, n] for m in range(0, 16) for n in range(0, 16) if 2**m - 2**n == 56]', [[6, 3]], 'Set A has m elements and set B has n elements. A has 56 more subsets than B. Find m and n.',
    ['2ᵐ − 2ⁿ = 56 = 8 × 7 = 2³ × (2³ − 1).', 'Write 2ᵐ − 2ⁿ = 2ⁿ(2<sup>m−n</sup> − 1). The odd part 7 = 2³ − 1 gives m − n = 3; the power part gives 2ⁿ = 8, n = 3.', 'So m = 6: 64 − 8 = 56 ✓.', 'Answer: <b>m = 6, n = 3</b>'], null, {S:[1, 2, 3]}),
  powItem('Subsets containing a', 'Core', {S:['a', 'b', 'c', 'd'], ask:'with', x:'a'}, 'How many subsets of {a, b, c, d} contain the element a?', ['Put a in. The other 3 elements are free: in or out.', 'Half of all 16 subsets contain a.']),
  powItem('Subsets with exactly 2 elements', 'Core', {S:[1, 2, 3, 4, 5], ask:'size', r:2}, 'How many 2-element subsets does {1, 2, 3, 4, 5} have?', ['List by the smaller element: 1 pairs with 2, 3, 4, 5 (4); 2 with 3, 4, 5 (3); 3 with 4, 5 (2); 4 with 5 (1).', '4 + 3 + 2 + 1 = 10 (this is ⁵C₂ from Ch 8).']),
  powItem('Non-empty subsets of {p, q, r}', 'Core', {S:['p', 'q', 'r'], ask:'ne'}, 'How many non-empty subsets does {p, q, r} have?', ['All subsets: 2³ = 8. Remove ∅.']),
  powItem('Pizza toppings: every possible order', 'Commerce', {S:['cheese', 'corn', 'olive', 'paneer'], ask:'all'}, 'A pizza outlet offers 4 extra toppings (cheese, corn, olive, paneer); a customer may choose any of them, or none. How many different topping choices are possible?',
    ['Each topping is in or out of the order: a choice is a subset of the 4 toppings.', 'The plain pizza (no topping) is the empty set ∅, and it counts.'], 'The menu system must handle 2⁴ = 16 combinations. Add a fifth topping and it doubles to 32: this is why product configurators (laptops, insurance riders, car variants) grow so fast.'),
  powItem('Bank add-ons: at least one, not all', 'Commerce', {S:['SMS', 'locker', 'card', 'insurance', 'sweep', 'demat'], ask:'pne'}, 'A bank account has 6 optional add-on services. A “custom bundle” must contain at least one service but not all six. How many custom bundles are possible?',
    ['All subsets of 6 services: 2⁶ = 64.', 'Remove ∅ (no service) and the full set (all six): proper, non-empty subsets.'], 'Bundles are subsets. The bank prices 62 custom bundles plus the “all-in” pack: knowing 2ⁿ tells the product team how many prices a rule-based engine must generate.'),
  powItem('Committee of investment funds', 'Commerce', {S:['Equity', 'Debt', 'Gold'], ask:'list'}, 'An investor may put money in any of three funds: Equity, Debt, Gold (or keep cash only). List every possible portfolio as a subset.',
    ['3 funds: 2³ = 8 portfolios.', 'Cash only = ∅; one fund: 3; two funds: 3; all three: 1.'], 'A robo-advisor that offers “any mix of these funds” must handle all 8 subsets, including cash only (∅). With 10 funds it would be 1,024 mixes, which is why advisors offer a few model portfolios.'),
  pyItem('P(A) has 128 elements: find n(A)', 'Exam', '[n for n in range(0, 20) if 2**n == 128][0]', 7, 'If P(A) has 128 elements, how many elements does A have?', ['n(P(A)) = 2ⁿ = 128.', '2⁷ = 128.', 'Answer: <b>n(A) = 7</b>'], null, {S:[1, 2, 3, 4, 5, 6, 7]})];
RF.subsets = () => `
<section class="panel">${secHead('subsets', 'Every element of A is either in a subset or out of it. Two choices for each element: that is why a set with n elements has 2ⁿ subsets.')}
 ${bigIdea('B ⊆ A when every element of B is in A. ∅ ⊆ A and A ⊆ A for every set A. The <b>power set</b> P(A) is the set of all subsets: n(P(A)) = 2ⁿ. Proper subsets (B ⊆ A, B ≠ A): 2ⁿ − 1. Do not mix ∈ (element) with ⊂ (subset): 2 ∈ {1, 2} but {2} ⊂ {1, 2}.')}
 ${player('pw', 'switch the elements on and off')}
 <div class="two"><div id="pwG"></div><div id="pwR"></div></div>
 ${xbox('pw', {items:PW_ITEMS, gen:() => drillNext('subsets'), load:it => playLoop('pw', 6, t => powScene(it, t), 1)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Product configurations double', 'A car with 5 optional features (sunroof, alloys, camera, …) has 2⁵ = 32 variants. Add one more feature and it becomes 64. This is why companies sell fixed “trims” instead of every subset.')}
 ${bizCard('Which customer segments?', 'Three tags (new, high-value, app user) give 2³ = 8 segments, from “none of the tags” (∅) to “all three”. A marketing plan that names fewer than 8 has left some segment out.')}
 ${bizCard('Access rights', 'A software role is a subset of the 5 permissions (view, add, edit, delete, approve): 32 possible roles. ∅ = no access, the full set = admin.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'How many subsets does {x, y, z, w, v} have?', opts:['32', '25', '10', '31'], a:0, why:'2⁵ = 32 (31 of them are proper).'})}
 ${tryM({q:'Which is true for every set A?', opts:['∅ ⊆ A', '∅ ∈ A', 'A ∈ A', 'A ⊂ ∅'], a:0, why:'The empty set is a subset of every set. It is an element only of sets that list it.'})}
 ${tryM({q:'A = {1, {2}}. Which is a subset of A?', opts:['{{2}}', '{2}', '2', '{1, 2}'], a:0, why:'The elements of A are 1 and {2}, so {{2}} (the set containing the element {2}) is a subset.'})}
 ${drillBox('subsets')}
 ${traps(['n(P(A)) = 2ⁿ counts ∅ and A itself.', 'P(∅) = {∅} has 1 element, not 0.', '⊂ in this book means “subset” (as ⊆); a <b>proper</b> subset leaves out at least one element.', '{2} ∈ {1, 2} is false; {2} ⊂ {1, 2} is true.'])}</section>`;

/* =========================================================================================
   3 · OPERATIONS & THE VENN SHADER
   ========================================================================================= */
const opsSteps = d => { const st = []; sxMask(d.e, d.k, st); return st.map(s => ({txt:sxShow(sxTxt(s.e)), m:s.m, set:setByMask(d.U, d.S, d.k, s.m)})); };
function opsItem(t, tag, d, q, pre, biz){
  d = Object.assign({kind:'ops'}, d); const res = opsAns(d), st = opsSteps(d);
  const steps = [...(pre.length ? pre : ['Work from the innermost bracket outwards, one operation at a time.']), ...st.map(s => `${s.txt} = ${fmtS(s.set)}`)];
  steps[steps.length - 1] = 'Answer: ' + sxShow(d.e) + ' = <b>' + fmtS(res) + '</b>';
  return I(t, tag, d, res, q, steps, biz);
}
const vennEls = d => d.U.map(x => [x, regOf(x, d.S, d.k)]);
function opsScene(it, t){
  const d = it.d, st = opsSteps(d), L = st.length, i = Math.min(L, Math.floor(t * (L + 0.999)));
  const m = i ? st[i - 1].m : 0;
  $('#opG').innerHTML = vennSVG({k:d.k, names:d.nm, shade:m, els:vennEls(d)});
  $('#opR').innerHTML = `<div class="lbl">Work from the inside out</div><ol class="steplist">${st.map((s, j) => `<li class="${j === i - 1 ? 'cur' : ''}" ${j < i ? '' : 'style="opacity:.35"'}>${s.txt} = ${j < i ? fmtS(s.set) : '?'}</li>`).join('')}</ol>
   <div class="stats-row" style="margin-top:8px">${stat('U', d.U.length + ' el.')}${['A', 'B', 'C'].slice(0, d.k).map((c, j) => stat((d.nm || 'ABC')[j] === c ? c : `${c} (${d.nm[j]})`, d.S[c].length, 'a' + (j + 1))).join('')}${stat('result', i === L ? setByMask(d.U, d.S, d.k, m).length + ' el.' : '…')}</div>`;
}
const U8 = range(1, 8), S8 = {A:[1, 2, 3, 4], B:[3, 4, 6], C:[5, 6, 7, 8]};
const MATHS = uniq([...'MATHEMATICS']), TRIG = uniq([...'TRIGONOMETRY']);
const CUST = {U:['Ali', 'Bea', 'Cal', 'Dev', 'Eva', 'Fay', 'Gul', 'Hal', 'Ivy'], S:{A:['Ali', 'Bea', 'Cal', 'Dev', 'Eva'], B:['Cal', 'Dev', 'Fay', 'Gul']}};
const OP_ITEMS = () => [
  opsItem('A − (B ∪ C)', 'Book', {U:U8, S:S8, k:3, e:'A-(B∪C)'}, 'U = {1, 2, …, 8}, A = {1, 2, 3, 4}, B = {3, 4, 6}, C = {5, 6, 7, 8}. Find A − (B ∪ C).', ['Brackets first, then the difference.']),
  opsItem('A ∩ C′', 'Book', {U:U8, S:S8, k:3, e:'A∩C′'}, 'U = {1, 2, …, 8}, A = {1, 2, 3, 4}, B = {3, 4, 6}, C = {5, 6, 7, 8}. Find A ∩ C′.', ['C′ = everything in U outside C.']),
  opsItem('B′ ∩ C′', 'Book', {U:U8, S:S8, k:3, e:'B′∩C′'}, 'U = {1, 2, …, 8}, A = {1, 2, 3, 4}, B = {3, 4, 6}, C = {5, 6, 7, 8}. Find B′ ∩ C′.', ['Complements first.']),
  opsItem('B′ ∪ A′', 'Book', {U:U8, S:S8, k:3, e:'B′∪A′'}, 'U = {1, 2, …, 8}, A = {1, 2, 3, 4}, B = {3, 4, 6}, C = {5, 6, 7, 8}. Find B′ ∪ A′.', ['Complements first, then join them.']),
  opsItem('A − (B ∪ C)′', 'Book', {U:U8, S:S8, k:3, e:'A-(B∪C)′'}, 'U = {1, 2, …, 8}, A = {1, 2, 3, 4}, B = {3, 4, 6}, C = {5, 6, 7, 8}. Find A − (B ∪ C)′.', ['Bracket, then its complement, then take it away from A.']),
  opsItem('MATHEMATICS ∩ TRIGONOMETRY', 'Book', {U:uniq([...MATHS, ...TRIG]), S:{A:MATHS, B:TRIG}, k:2, e:'A∩B', nm:['MATHS', 'TRIG']}, 'A = letters of MATHEMATICS, B = letters of TRIGONOMETRY. Find A ∩ B. How many elements does A ∪ B have?',
    [`A = ${fmtS(MATHS)}, B = ${fmtS(TRIG)}.`, `A ∪ B has 8 + 9 − 4 = 13 letters, so n(A ∪ B) = 13.`]),
  opsItem('Primes < 20 minus evens < 15', 'Book', {U:range(1, 19), S:{A:[2, 3, 5, 7, 11, 13, 17, 19], B:[2, 4, 6, 8, 10, 12, 14]}, k:2, e:'A-B', nm:['Primes', 'Evens']}, 'A = primes less than 20, B = even natural numbers less than 15. Find A − B.',
    ['A = {2, 3, 5, 7, 11, 13, 17, 19}, B = {2, 4, 6, 8, 10, 12, 14}. Only 2 is in both.']),
  opsItem('(A ∪ B)′ for primes and evens', 'Book', {U:range(1, 19), S:{A:[2, 3, 5, 7, 11, 13, 17, 19], B:[2, 4, 6, 8, 10, 12, 14]}, k:2, e:'(A∪B)′', nm:['Primes', 'Evens']}, 'A = primes less than 20, B = even natural numbers less than 15, U = {1, 2, …, 19}. Find (A ∪ B)′.',
    ['The book does not state U; its key fits U = {1, 2, …, 19}, so say so in your answer.']),
  opsItem('Omnichannel customers: A ∩ B', 'Commerce', {U:CUST.U, S:CUST.S, k:2, e:'A∩B', nm:['Online', 'Store']}, 'A = customers who bought online, B = customers who bought in the store, U = all 9 customers on the list. Find A ∩ B.',
    [`A = ${fmtS(CUST.S.A)}, B = ${fmtS(CUST.S.B)}.`], 'A ∩ B is the <b>omnichannel</b> segment: customers who use both. Retailers study them closely because they usually spend the most.'),
  opsItem('Online-only customers: A − B', 'Commerce', {U:CUST.U, S:CUST.S, k:2, e:'A-B', nm:['Online', 'Store']}, 'A = customers who bought online, B = customers who bought in the store (9 customers in all). Find A − B, the online-only customers.', [`A = ${fmtS(CUST.S.A)}, B = ${fmtS(CUST.S.B)}.`], 'A − B are online-only customers: the target for a “visit our store” coupon. B − A get the “try our app” offer.'),
  opsItem('Inactive customers: (A ∪ B)′', 'Commerce', {U:CUST.U, S:CUST.S, k:2, e:'(A∪B)′', nm:['Online', 'Store']}, 'A = customers who bought online, B = customers who bought in the store, U = all 9 customers. Find (A ∪ B)′.', [`A = ${fmtS(CUST.S.A)}, B = ${fmtS(CUST.S.B)}, U = ${fmtS(CUST.U)}.`, 'A ∪ B = everyone who bought anywhere.'], '(A ∪ B)′ bought nothing this month: the list for a win-back campaign.'),
  opsItem('Even or multiple of 3, and prime', 'Core', {U:range(1, 12), S:{A:[2, 4, 6, 8, 10, 12], B:[3, 6, 9, 12], C:[2, 3, 5, 7, 11]}, k:3, e:'(A∪B)∩C', nm:['Even', 'Mult 3', 'Prime']}, 'U = {1, …, 12}, A = even numbers, B = multiples of 3, C = primes. Find (A ∪ B) ∩ C.', ['A ∪ B first.']),
  opsItem('Symmetric difference', 'Exam', {U:range(1, 8), S:{A:[1, 2, 3, 4, 5], B:[4, 5, 6, 7]}, k:2, e:'(A-B)∪(B-A)'}, 'U = {1, …, 8}, A = {1, 2, 3, 4, 5}, B = {4, 5, 6, 7}. Find (A − B) ∪ (B − A).', ['Each difference separately, then join.']),
  opsItem('SKUs with at least two suppliers', 'Commerce', {U:['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9'], S:{A:['P1', 'P2', 'P3', 'P5'], B:['P2', 'P4', 'P5', 'P6'], C:['P3', 'P5', 'P6', 'P7']}, k:3, e:'(A∩B)∪(A∩C)∪(B∩C)', nm:['Vendor A', 'Vendor B', 'Vendor C']},
    'Products P1–P9. Vendor A supplies {P1, P2, P3, P5}, vendor B {P2, P4, P5, P6}, vendor C {P3, P5, P6, P7}. Which products have at least two suppliers?', ['“At least two” = in A ∩ B, or A ∩ C, or B ∩ C.'],
    'Products with two or more suppliers are safe if one vendor fails. The rest (here P1, P4, P7) are single-source risks, and P8, P9 have no supplier at all: (A ∪ B ∪ C)′.')];

/* the "shade it yourself" game */
const SG_BANK = {2:['A∩B', 'A∪B', 'A-B', 'B-A', 'A′', '(A∪B)′', '(A∩B)′', 'A′∩B', 'A∪B′', '(A-B)∪(B-A)'], 3:['A∩B∩C', 'A∪B∪C', '(A∪B)∩C', 'A∩(B∪C)', 'A-(B∪C)', '(A∩B)-C', 'A∪(B∩C)', '(A∩B)∪(A∩C)∪(B∩C)', '(A∪B)-C', 'A′∩B′∩C′', 'C-(A∪B)', '(A∩C)∪B']};
const SG = {k:2, e:'A∩B', m:0, done:false, score:0, tries:0};
function sgNew(){ SG.k = Math.random() < 0.45 ? 2 : 3; let e; do { e = pick(SG_BANK[SG.k]); } while (e === SG.e); SG.e = e; SG.m = 0; SG.done = false; sgDraw(); }
function sgDraw(msg = ''){
  const box = $('#sgBox'); if (!box) return; const tgt = sxMask(SG.e, SG.k);
  box.innerHTML = `<p style="margin:0 0 6px">Shade <b style="font-size:18px">${sxShow(SG.e)}</b> by clicking regions, then press Check.</p>
   <div style="max-width:420px">${vennSVG({k:SG.k, shade:SG.done ? tgt : SG.m, bad:SG.done ? SG.m ^ tgt : 0, click:!SG.done, aria:'click regions to shade'})}</div>
   <div class="actions"><button class="btn small primary" data-sg="check">Check</button><button class="btn small" data-sg="clear">Clear</button><button class="btn small" data-sg="new">New expression</button><span class="badge ok">Right ${SG.score}/${SG.tries}</span></div><div class="fb">${msg}</div>`;
}
document.addEventListener('click', e => {
  const r = e.target.closest('#sgBox .venn.click .vr'); if (r){ SG.m ^= 1 << +r.dataset.r; sgDraw(); return; }
  const b = e.target.closest('[data-sg]'); if (!b) return; const a = b.dataset.sg;
  if (a === 'new') return sgNew(); if (a === 'clear'){ SG.m = 0; SG.done = false; return sgDraw(); }
  if (SG.done) return; const tgt = sxMask(SG.e, SG.k); SG.tries++; SG.done = true; const ok = SG.m === tgt; if (ok) SG.score++;
  sgDraw(ok ? '<span class="ok">✓ Exactly right.</span>' : `<span class="no">✗ Not quite.</span> The correct shading is shown; red marks the regions you got wrong. ${[...Array(1 << SG.k).keys()].filter(r => (SG.m ^ tgt) >> r & 1).map(r => regName(r, SG.k, ['A', 'B', 'C'])).join('; ')}.`);
});
RF.ops = () => `
<section class="panel">${secHead('ops', 'Union, intersection, difference and complement, shaded on a Venn diagram one bracket at a time.')}
 ${bigIdea('A ∪ B = in A <b>or</b> B (or both). A ∩ B = in <b>both</b>. A − B = in A but <b>not</b> in B (= A ∩ B′). A′ = U − A = <b>not</b> in A. A and B are <b>disjoint</b> when A ∩ B = ∅. Work from the innermost bracket outwards, and write each part as you go.')}
 ${player('op', 'shade each part in turn')}
 <div class="two"><div id="opG"></div><div id="opR"></div></div>
 ${xbox('op', {items:OP_ITEMS, gen:() => drillNext('ops'), load:it => playLoop('op', 5, t => opsScene(it, t), 1)})}
</section>
<section class="panel"><h3>Game: shade it yourself</h3><p class="note">A new expression each time. Click a region to shade or unshade it.</p><div id="sgBox"></div></section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Segments are set operations', 'Online ∩ Store = omnichannel; Online − Store = online-only; (Online ∪ Store)′ = inactive. A CRM “segment builder” is a Venn shader with AND, OR, NOT buttons.')}
 ${bizCard('Merging two price lists', 'Distributor lists A and B: A ∪ B is the combined catalogue, A ∩ B the items to compare prices on, B − A the new items to add. Union never double-lists an item.')}
 ${bizCard('Disjoint = mutually exclusive', 'Invoices are either paid or unpaid: the two sets are disjoint and together make U. Accounting reports rely on classes that are disjoint and cover everything (Economics Ch 3 calls this exclusive and exhaustive).')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'U = {1, …, 6}, A = {1, 2, 3}, B = {2, 4, 6}. A − B =', opts:['{1, 3}', '{2}', '{4, 6}', '{1, 3, 4, 6}'], a:0, why:'Remove from A anything that is in B: 2 goes.'})}
 ${tryM({q:'Same sets. (A ∪ B)′ =', opts:['{5}', '{1, 3, 5}', '{5, 6}', '∅'], a:0, why:'A ∪ B = {1, 2, 3, 4, 6}; only 5 is left in U.'})}
 ${tryM({q:'A − B is always equal to', opts:['A ∩ B′', 'B − A', 'A′ ∩ B', 'A ∪ B′'], a:0, why:'In A and not in B.'})}
 ${drillBox('ops')}
 ${traps(['A − B ≠ B − A. Read the order.', 'A complement is taken inside U: change U and A′ changes.', '(A ∪ B)′ is not A′ ∪ B′ (see De Morgan, next section).', 'List each element once in a union.'])}</section>`;
AF.ops = () => sgNew();

/* =========================================================================================
   4 · LAWS & DE MORGAN
   ========================================================================================= */
const maskList = (m, k, nm = ['A', 'B', 'C']) => [...Array(1 << k).keys()].filter(r => m >> r & 1).map(r => regName(r, k, nm));
function lawItem(t, tag, d, q, pre, biz){
  d = Object.assign({kind:'law'}, d); const L = sxMask(d.l, d.k), R = sxMask(d.r, d.k), res = L === R, diff = L ^ R;
  const steps = [...pre, `LHS ${sxShow(d.l)} covers: ${maskList(L, d.k).join('; ') || 'no region'}.`, `RHS ${sxShow(d.r)} covers: ${maskList(R, d.k).join('; ') || 'no region'}.`];
  if (d.U) steps.push(`With the given sets: LHS = ${fmtS(setByMask(d.U, d.S, d.k, L))}, RHS = ${fmtS(setByMask(d.U, d.S, d.k, R))}.`);
  steps.push(res ? `Answer: the same regions, so <b>${sxShow(d.l)} = ${sxShow(d.r)}</b> for every choice of sets (it is a law).` : `Answer: <b>not equal</b>. The region “${maskList(diff, d.k)[0]}” is in one side but not the other, so any element placed there is a counter-example.`);
  return I(t, tag, d, res, q, steps, biz);
}
function lawScene(it, t){
  const d = it.d, sl = [], sr = []; sxMask(d.l, d.k, sl); sxMask(d.r, d.k, sr); const nl = Math.max(1, sl.length), nr = Math.max(1, sr.length);
  const i = Math.min(nl, Math.floor(t * 2 * (nl + 0.999))), j = t < 0.5 ? 0 : Math.min(nr, Math.floor((t - 0.5) * 2 * (nr + 0.999)));
  const L = sxMask(d.l, d.k), R = sxMask(d.r, d.k), mL = sl.length ? (i ? sl[i - 1].m : 0) : (i ? L : 0), mR = sr.length ? (j ? sr[j - 1].m : 0) : (j ? R : 0), end = t >= 0.999;
  const els = d.U ? vennEls(d) : null, lab = (s, k) => s.length ? sxShow(sxTxt(s[k - 1].e)) : '';
  $('#lwG').innerHTML = `<div class="two"><div><div class="lbl" style="text-align:center">LHS: ${sxShow(d.l)}${i && i < nl ? ' · now ' + lab(sl, i) : ''}</div>${vennSVG({k:d.k, shade:mL, els, bad:end ? L & ~R : 0})}</div>
   <div><div class="lbl" style="text-align:center">RHS: ${sxShow(d.r)}${j && j < nr ? ' · now ' + lab(sr, j) : ''}</div>${vennSVG({k:d.k, shade:mR, els, bad:end ? R & ~L : 0})}</div></div>`;
  const regs = [...Array(1 << d.k).keys()];
  $('#lwR').innerHTML = end ? `<div class="atw"><table class="tt"><tr><th>region</th>${['A', 'B', 'C'].slice(0, d.k).map(c => `<th>in ${c}?</th>`).join('')}<th>LHS</th><th>RHS</th></tr>${regs.map(r => { const a = L >> r & 1, b = R >> r & 1;
     return `<tr class="${a !== b ? 'hot' : ''}"><td style="font-family:var(--f-body);text-align:left">${regName(r, d.k, ['A', 'B', 'C'])}</td>${['A', 'B', 'C'].slice(0, d.k).map((c, q) => `<td class="${r >> q & 1 ? 'T' : 'F'}">${r >> q & 1 ? '✓' : '·'}</td>`).join('')}<td class="${a ? 'sh' : ''}">${a ? 'shaded' : ''}</td><td class="${b ? 'sh' : ''}">${b ? 'shaded' : ''}</td></tr>`; }).join('')}</table></div>
     <p class="verdict">${L === R ? '✓ Every region agrees: this is a <b>law</b>, true for all sets.' : '✗ The highlighted region differs: <b>not a law</b>. Red on the diagrams shows it.'}</p>` : `<p class="note">The left diagram builds the LHS step by step, then the right one builds the RHS. At the end every region is compared.</p>`;
}
const DM = {U:range(1, 10), S:{A:[1, 2, 3, 4, 5], B:[2, 4, 6, 8]}};
const LW_ITEMS = () => [
  lawItem('De Morgan: (A ∪ B)′ = A′ ∩ B′', 'Book', {k:2, l:'(A∪B)′', r:'A′∩B′', U:DM.U, S:DM.S}, 'U = {1, …, 10}, A = {1, 2, 3, 4, 5}, B = {2, 4, 6, 8}. Verify (A ∪ B)′ = A′ ∩ B′.', ['“Not in (A or B)” is the same as “not in A and not in B”.']),
  lawItem('De Morgan: (A ∩ B)′ = A′ ∪ B′', 'Book', {k:2, l:'(A∩B)′', r:'A′∪B′', U:DM.U, S:DM.S}, 'Same sets. Verify (A ∩ B)′ = A′ ∪ B′.', ['“Not in both” = “missing from A or missing from B”.']),
  lawItem('Table 4.2 as printed: A ∩ (B ∩ C) = (A ∩ B) ∪ (A ∩ C)?', 'Book', {k:3, l:'A∩(B∩C)', r:'(A∩B)∪(A∩C)'}, 'The book’s Table 4.2 prints the distributive law as A ∩ (B ∩ C) = (A ∩ B) ∪ (A ∩ C). Is that statement true for all sets?',
    ['This is a book slip: the law should read A ∩ (B ∪ C) on the left. Test the printed form region by region.']),
  lawItem('Distributive: A ∩ (B ∪ C)', 'Core', {k:3, l:'A∩(B∪C)', r:'(A∩B)∪(A∩C)'}, 'Show that A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C).', ['∩ spreads over ∪ just as × spreads over +.']),
  lawItem('Distributive: A ∪ (B ∩ C)', 'Core', {k:3, l:'A∪(B∩C)', r:'(A∪B)∩(A∪C)'}, 'Show that A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C).', ['Here ∪ spreads over ∩ (no number rule looks like this one).']),
  lawItem('Difference as intersection', 'Core', {k:2, l:'A-B', r:'A∩B′'}, 'Show that A − B = A ∩ B′.', ['In A, and not in B.']),
  lawItem('A − (B ∪ C) = (A − B) ∩ (A − C)', 'Core', {k:3, l:'A-(B∪C)', r:'(A-B)∩(A-C)'}, 'Is A − (B ∪ C) = (A − B) ∩ (A − C) for all sets?', ['De Morgan inside a difference: removing (B or C) means removing B and removing C.']),
  lawItem('Trap: A − (B ∩ C) = (A − B) ∩ (A − C)?', 'Exam', {k:3, l:'A-(B∩C)', r:'(A-B)∩(A-C)'}, 'Is A − (B ∩ C) = (A − B) ∩ (A − C) for all sets?', ['De Morgan flips ∩ into ∪: the correct law is A − (B ∩ C) = (A − B) ∪ (A − C).']),
  lawItem('Trap: (A − B) ∪ B = A?', 'Exam', {k:2, l:'(A-B)∪B', r:'A'}, 'Is (A − B) ∪ B = A for all sets A and B?', ['Taking B away and adding it back gives A ∪ B, which is A only when B ⊆ A.']),
  lawItem('Absorption: A ∪ (A ∩ B) = A', 'Core', {k:2, l:'A∪(A∩B)', r:'A'}, 'Show that A ∪ (A ∩ B) = A.', ['A ∩ B is already inside A.']),
  lawItem('Symmetric difference two ways', 'Exam', {k:2, l:'(A∪B)-(A∩B)', r:'(A-B)∪(B-A)'}, 'Show that (A ∪ B) − (A ∩ B) = (A − B) ∪ (B − A).', ['Both mean “in exactly one of the two sets”.']),
  lawItem('Discount rule: not (member or sale day)', 'Commerce', {k:2, l:'(A∪B)′', r:'A′∩B′', nm:['Member', 'Sale day']}, 'A = orders by members, B = orders on a sale day. The full-price orders are (A ∪ B)′. Is that the same as A′ ∩ B′ (non-members on ordinary days)?',
    ['“Not (member or sale day)” = “not a member and not a sale day”: De Morgan.'], 'Billing software writes rules like <i>if not (member or saleDay) then fullPrice</i>. De Morgan lets an analyst rewrite it as <i>not member and not saleDay</i> without changing a single bill.'),
  lawItem('Trap: not (member and coupon)', 'Commerce', {k:2, l:'(A∩B)′', r:'A′∩B′'}, 'A = members, B = coupon holders. A manager says the customers who are “not (members with a coupon)” are the non-members without a coupon, A′ ∩ B′. Is that right?',
    ['(A ∩ B)′ = A′ ∪ B′, which also contains members without a coupon and coupon holders who are not members.'], 'Mixing up the two De Morgan laws is a classic rule-writing bug: here it would exclude every member without a coupon (and every non-member with one) from the offer.')];
function lawTest(){
  const l = $('#ltL').value, r = $('#ltR').value, out = $('#ltO');
  const k = /[cC]/.test(l + r) ? 3 : 2; let L, R;
  try { L = sxMask(l, k); R = sxMask(r, k); } catch(e){ out.innerHTML = '<span class="no">Could not read that. Use A, B, C, U, ∅ with ∪ ∩ − ′ and brackets (u, n, - and \' also work).</span>'; return; }
  out.innerHTML = L === R ? `<span class="ok">✓ Equal for all sets</span>: both cover ${maskList(L, k).join('; ') || 'no region'}.` : `<span class="no">✗ Not a law.</span> Counter-example: put one element in the region “${maskList(L ^ R, k)[0]}”. It is on the ${L >> [...Array(1 << k).keys()].find(r => (L ^ R) >> r & 1) & 1 ? 'left' : 'right'} side only.`;
}
RF.laws = () => `
<section class="panel">${secHead('laws', 'A law of sets is true for every choice of sets. Test one by shading both sides and comparing every region.')}
 ${bigIdea('<b>De Morgan:</b> (A ∪ B)′ = A′ ∩ B′ and (A ∩ B)′ = A′ ∪ B′: the complement flips ∪ and ∩. <b>Distributive:</b> A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C) and A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C). Also A − B = A ∩ B′, A ∪ A′ = U, A ∩ A′ = ∅. Two expressions are equal exactly when they shade the same regions.')}
 ${player('lw', 'build the left side, then the right side')}
 <div id="lwG"></div><div id="lwR" style="margin-top:8px"></div>
 ${xbox('lw', {items:LW_ITEMS, gen:() => drillNext('laws'), load:it => playLoop('lw', 6, t => lawScene(it, t), 1)})}
</section>
<section class="panel"><h3>Law tester: type any two expressions</h3>
 <div class="actions"><input id="ltL" value="(A∩B)′" aria-label="left side" style="max-width:190px"><span>=?</span><input id="ltR" value="A′∪B′" aria-label="right side" style="max-width:190px"><button class="btn small primary" id="ltGo">Test</button></div><div id="ltO" class="fb"></div></section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Rewriting eligibility rules', '“Not (salaried or pensioner)” = “not salaried and not pensioner”. Loan and subsidy rules are rewritten this way all the time; De Morgan guarantees nobody gains or loses eligibility.')}
 ${bizCard('Distributive law in targeting', 'Chennai ∩ (app users ∪ card users) = (Chennai ∩ app) ∪ (Chennai ∩ card): one campaign with the region filter applied once, or two campaigns. Same customers either way.')}
 ${bizCard('Testing a rule with one counter-example', 'One customer in the wrong region is enough to prove two rules differ. The region table at the end of the animation is exactly how a tester finds that case.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'(A ∩ B)′ =', opts:['A′ ∪ B′', 'A′ ∩ B′', 'A ∪ B', 'A − B'], a:0, why:'De Morgan: the complement turns ∩ into ∪.'})}
 ${tryM({q:'A ∩ (B ∪ C) =', opts:['(A ∩ B) ∪ (A ∩ C)', '(A ∩ B) ∩ (A ∩ C)', '(A ∪ B) ∩ C', 'A ∪ (B ∩ C)'], a:0, why:'∩ distributes over ∪.'})}
 ${tryM({q:'A ∪ A′ =', opts:['U', '∅', 'A', 'A′'], a:0, why:'Every element is either in A or not in A.'})}
 ${drillBox('laws')}
 ${traps(['Writing (A ∪ B)′ = A′ ∪ B′: the complement must flip the sign.', 'Checking a “law” with one example proves nothing; one counter-example disproves it.', 'Book slip: Table 4.2 prints A ∩ (B ∩ C) on the left of the distributive law; it should be A ∩ (B ∪ C).'])}</section>`;
AF.laws = () => { $('#ltGo').onclick = lawTest; lawTest(); };

/* =========================================================================================
   5 · COUNTING WITH TWO SETS · 6 · THREE-SET SURVEYS
   ========================================================================================= */
function leastItem(t, tag, d, q, nm, biz){
  d = Object.assign({kind:'least', nm}, d); const lo = Math.max(0, d.a + d.b - d.U), hi = Math.min(d.a, d.b);
  return I(t, tag, d, [lo, hi], q, [`Let y = number in both. Only ${nm[0]} = ${nI(d.a)} − y, only ${nm[1]} = ${nI(d.b)} − y, and the people outside both = ${nI(d.U)} − (${nI(d.a)} + ${nI(d.b)} − y).`,
    `Nobody can be counted below zero: ${nI(d.U)} − ${nI(d.a + d.b)} + y ≥ 0, so y ≥ ${nI(d.a + d.b)} − ${nI(d.U)} = ${nI(d.a + d.b - d.U)}.`,
    `Also y ≤ the smaller group, ${nI(hi)} (when one circle sits inside the other).`, `Answer: at least <b>${nI(lo)}</b> (and at most ${nI(hi)}) like both`], biz);
}
function cntScene(pre, it, t){
  const d = it.d, G = $('#' + pre + 'G'), R = $('#' + pre + 'R');
  if (d.kind === 'least'){
    const lo = Math.max(0, d.a + d.b - d.U), hi = Math.min(d.a, d.b), y = Math.round(hi - t * (hi - lo)), out = d.U - d.a - d.b + y;
    G.innerHTML = vennSVG({k:2, names:d.nm, nums:{0:nI(out), 1:nI(d.a - y), 2:nI(d.b - y), 3:nI(y)}, numCls:{3:'new', 0:out === 0 ? 'bad' : ''}, hot:t >= 0.999 ? 8 : 0});
    R.innerHTML = `<div class="stats-row">${stat('n(U)', nI(d.U))}${stat('n(' + d.nm[0] + ')', nI(d.a), 'a1')}${stat('n(' + d.nm[1] + ')', nI(d.b), 'a2')}${stat('in both', nI(y), 'a3')}</div>
     <p class="note" style="margin:6px 0 0">${t < 0.999 ? 'The circles slide apart: the overlap shrinks and the number outside both falls…' : `The outside region has reached 0. Any smaller overlap would need a negative number of people, so the <b>least</b> overlap is ${nI(lo)} = n(A) + n(B) − n(U).`}</p>`;
    return;
  }
  if (d.kind === 'py'){ G.innerHTML = d.show ? vennSVG(d.show) : ''; R.innerHTML = `<p class="note">${d.note || 'Read the regions, then solve the equation in the steps.'}</p>`; return; }
  const S = it.sol || cntSolve(d.k, d.facts, d.nm), L = S.steps.length, i = Math.min(L, Math.floor(t * (L + 0.999)));
  const nums = {}, cls = {}; for (let r = 0; r < 1 << d.k; r++){ nums[r] = '?'; cls[r] = 'dim'; }
  S.steps.slice(0, i).forEach((s, j) => { nums[s.r] = nI(S.val[s.r]); cls[s.r] = S.val[s.r] < 0 ? 'bad' : j === i - 1 ? 'new' : ''; });
  const askM = d.ask.reduce((m, e) => m | sxMask(e, d.k), 0), hot = i === L ? askM : i ? S.steps[i - 1].used : 0;
  G.innerHTML = vennSVG({k:d.k, names:d.nm, nums, numCls:cls, hot});
  R.innerHTML = `<div class="lbl">Facts</div><div class="chips" style="margin:4px 0 8px">${d.facts.map(([e, v]) => `<span class="chip" style="font-family:var(--f-body)">n(${sxShow(e, d.nm).replace(/[∩∪]/g, ' $& ')}) = ${nI(v)}</span>`).join('')}</div>
   <ol class="steplist">${S.steps.map((s, j) => `<li class="${j === i - 1 ? 'cur' : ''}" ${j < i ? '' : 'hidden'}>${regName(s.r, d.k, d.nm)} = ${nI(S.val[s.r])}</li>`).join('')}</ol>
   ${i === L ? `<p class="verdict">${d.ask.map(e => `n(${sxShow(e, d.nm)}) = <b>${nI(maskSum(S.val, sxMask(e, d.k)))}</b>`).join(' · ')}</p>` : `<p class="note">Region ${i + 1} of ${L}: purple marks the fact being used.</p>`}`;
}
const C2_ITEMS = () => [
  cntItem('Tea and coffee (20 family members)', 'Book', 2, ['Tea', 'Coffee'], [['A∪B', 20, 'n(T ∪ C)'], ['A', 12, 'n(T)'], ['B', 15, 'n(C)']], [['A∩B', 'Both'], ['A-B', 'Only tea'], ['B-A', 'Only coffee']],
    'In a family of 20, each person likes tea or coffee (or both). 12 like tea and 15 like coffee. How many like (i) both (ii) only tea (iii) only coffee?', null,
    {pre:['Formula route: n(T ∩ C) = n(T) + n(C) − n(T ∪ C) = 12 + 15 − 20 = 7. The Venn route below gives the same.']}),
  cntItem('Hindi only, both, English only (400)', 'Book', 2, ['Hindi', 'English'], [['A∪B', 400, 'n(H ∪ E)'], ['A-B', 230, 'Hindi only'], ['A∩B', 70, 'Both']], [['B-A', 'English only']],
    '400 people speak Hindi or English or both. 230 speak only Hindi and 70 speak both. How many speak only English?'),
  cntItem('70 people, 10 speak neither', 'Book', 2, ['Hindi', 'English'], [['U', 70], ['A', 45, 'n(H)'], ['B', 33, 'n(E)'], ['(A∪B)′', 10, 'Neither']], [['A∩B', 'Both'], ['B-A', 'Only English']],
    'Of 70 people, 45 speak Hindi, 33 speak English and 10 speak neither. How many speak both? How many speak only English?'),
  cntItem('Phone, car and 40,000 families', 'Book', 2, ['Phone', 'Car'], [['U', 100, 'All families (%)'], ['A', 25, 'n(P)'], ['B', 15, 'n(C)'], ['(A∪B)′', 65, 'Neither']], [['A∪B', 'Phone or car (%)'], ['A∩B', 'Both (%)']],
    'In a town 25% of families own a phone, 15% own a car and 65% own neither. 2,000 families own both. What percentage own a phone or a car? How many families are there?', null,
    {pre:['Work in percentages: take 100 families.'], post:['Both = 5% of all families = 2,000, so the town has 2,000 × 100 ÷ 5 = <b>40,000</b> families.'], ansTxt:'<b>35%</b> own a phone or a car; <b>40,000</b> families', chk:[['2000 * 100 // 5', 40000]]}),
  cntItem('Is this data correct? (500 car owners)', 'Book', 2, ['Car A', 'Car B'], [['U', 500], ['A', 400, 'n(A)'], ['B', 200, 'n(B)'], ['A∩B', 50, 'n(A ∩ B)']], [['A∪B', 'n(A ∪ B)'], ['(A∪B)′', 'Owners of neither']],
    'A survey of 500 car owners says 400 own car A, 200 own car B and 50 own both. Is the data correct?', 'An auditor runs exactly this check on survey and sales data: the parts can never add up to more than the whole.',
    {post:['n(A ∪ B) = 550 is more than the 500 people surveyed, and “neither” would be −50: impossible.'], ansTxt:'the data are <b>incorrect</b> (n(A ∪ B) = 550 > 500)'}),
  cntItem('Find n(U) from n(A′ ∩ B′) = 300', 'Book', 2, ['A', 'B'], [['A', 200], ['B', 300], ['A∩B', 100], ['(A∪B)′', 300, 'n(A′ ∩ B′)']], [['U', 'n(U)']],
    'n(A) = 200, n(B) = 300, n(A ∩ B) = 100. For which n(U) is n(A′ ∩ B′) = 300? (i) 600 (ii) 700 (iii) 800 (iv) 900', null, {pre:['A′ ∩ B′ = (A ∪ B)′ by De Morgan: the region outside both circles.'], ansTxt:'n(U) = <b>700</b>, option (ii)'}),
  leastItem('Least number who like both products', 'Book', {U:1000, a:720, b:450}, 'In a survey of 1,000 consumers, 720 like product A and 450 like product B. What is the least number that must like both?', ['A', 'B'],
    'Market researchers use this bound: with 720 and 450 out of 1,000, at least 170 customers already use both, the guaranteed overlap for a combo offer.'),
  cntItem('Class of 35: Economics but not Maths', 'Book', 2, ['Maths', 'Eco'], [['A∪B', 35, 'Class'], ['A', 17, 'n(M)']], [['B-A', 'Economics but not Maths']],
    'In a class of 35, every student takes Maths or Economics (or both). 17 take Maths. How many take Economics but not Maths?'),
  cntItem('n(A) = 15, n(B) = 20, n(A ∪ B) = 28', 'Book', 2, ['A', 'B'], [['A', 15], ['B', 20], ['A∪B', 28]], [['A∩B', 'n(A ∩ B)'], ['A-B', 'n(A − B)']], 'n(A) = 15, n(B) = 20 and n(A ∪ B) = 28. Find n(A ∩ B) and n(A − B).'),
  cntItem('Maths and Science: who likes neither?', 'Book', 2, ['Maths', 'Science'], [['U', 100], ['A', 72, 'n(M)'], ['B', 65, 'n(S)'], ['A∩B', 58, 'Both']], [['A-B', 'Only Maths'], ['B-A', 'Only Science'], ['(A∪B)′', 'Neither']],
    '100 students: 72 like Maths, 65 like Science, 58 like both. How many like only Maths, only Science, neither?', null, {post:['(The book key prints 79 for “neither”; 79 is the number who like at least one subject.)']}),
  cntItem('Programming and Data Science (150)', 'Book', 2, ['Prog', 'Data Sci'], [['U', 150], ['A', 85, 'n(A)'], ['B', 70, 'n(B)'], ['A∩B', 35, 'Both']], [['#1', 'Exactly one course'], ['(A∪B)′', 'n(A′ ∩ B′)']],
    'An online platform has 150 students: 85 in Programming (A), 70 in Data Science (B), 35 in both. How many are in exactly one course? Find n(A′ ∩ B′) and say what it means.', 'A′ ∩ B′ = students in neither course: the 30 people the sales team should call about a first course.'),
  cntItem('UPI and card payers', 'Commerce', 2, ['UPI', 'Card'], [['U', 200, 'Customers'], ['A', 150, 'n(UPI)'], ['B', 90, 'n(Card)'], ['A∩B', 60, 'Both']], [['A-B', 'UPI only'], ['B-A', 'Card only'], ['(A∪B)′', 'Neither (cash)']],
    'A shop’s 200 customers: 150 pay by UPI, 90 by card, 60 use both. How many use only UPI, only cards, and neither?', 'If the shop drops card machines, it can lose at most the 30 card-only customers, not 90: the 60 who use both can switch to UPI.'),
  cntItem('Unduplicated reach of two ads', 'Commerce', 2, ['Paper', 'TV'], [['A', 50000, 'Saw the paper ad'], ['B', 80000, 'Saw the TV ad'], ['A∩B', 20000, 'Saw both']], [['A∪B', 'People reached'], ['A-B', 'Reached only by the paper']],
    'A campaign’s newspaper ad reached 50,000 people and its TV ad 80,000; 20,000 saw both. How many different people did the campaign reach?', 'Agencies report <b>unduplicated reach</b> n(A ∪ B), not 50,000 + 80,000. Paying for the 20,000 twice is the “frequency” part of the budget.'),
  cntItem('Insurance cross-sell', 'Commerce', 2, ['Health', 'Motor'], [['U', 1200, 'Policyholders'], ['A', 700, 'n(Health)'], ['B', 650, 'n(Motor)'], ['(A∪B)′', 150, 'Life cover only']], [['A∩B', 'Hold both'], ['B-A', 'Motor only']],
    'An insurer has 1,200 policyholders: 700 hold health cover, 650 motor cover, and 150 hold neither (life cover only). How many hold both health and motor?', 'The 300 who hold both are the cross-sell success; the 350 motor-only customers are the next target for a health policy.'),
  cntItem('Passed both tests (70 students)', 'Exam', 2, ['Fail I', 'Fail II'], [['U', 70], ['A', 35, 'Failed I (50%)'], ['B', 28, 'Failed II (40%)'], ['A∩B', 21, 'Failed both']], [['A∪B', 'Failed at least one'], ['(A∪B)′', 'Passed both']],
    '70 students took two tests: 50% failed Test I, 40% failed Test II and 21 failed both. How many passed both? (a) 21 (b) 7 (c) 28 (d) 14', null,
    {pre:['50% of 70 = 35; 40% of 70 = 28. (The book’s question leaves out the 21 who failed both; its key uses it.)'], ansTxt:'<b>28</b> passed both, option (c)'}),
  pyItem('Election: y% for A, (y + 30)% for B', 'Exam', '[y for y in range(0, 101) if y + (y + 30) + 20 == 100][0]', 25, 'In an election between A and B, y% of the voters voted for A and (y + 30)% for B; 20% did not vote. Find y. (a) 30 (b) 25 (c) 40 (d) 35',
    ['Voters for A and for B are disjoint groups (one vote each), and the non-voters are the rest.', 'y + (y + 30) + 20 = 100 ⇒ 2y = 50.', 'Answer: <b>y = 25</b>, option (b)'], null, {show:{k:2, names:['A', 'B'], nums:{1:'y', 2:'y + 30', 0:'20'}}, note:'Two candidates, one vote each: nobody is in both circles, so the overlap is empty.'})];
const C3_ITEMS = () => [
  cntItem('Three newspapers (60 people)', 'Book', 3, ['H', 'T', 'I'], [['U', 60], ['A', 25, 'n(H)'], ['B', 26, 'n(T)'], ['C', 26, 'n(I)'], ['A∩C', 9, 'n(H ∩ I)'], ['A∩B', 11, 'n(H ∩ T)'], ['B∩C', 8, 'n(T ∩ I)'], ['A∩B∩C', 3, 'All three']],
    [['A∪B∪C', 'At least one'], ['#1', 'Exactly one']], '60 people: 25 read H, 26 read T, 26 read I; 9 read H and I, 11 read H and T, 8 read T and I, 3 read all three. How many read (i) at least one paper (ii) exactly one?'),
  cntItem('Masks, distancing and hand-washing', 'Book', 3, ['S', 'M', 'W'], [['A∪B∪C', 25, 'Everyone (at least one)'], ['B', 15, 'n(M)'], ['A', 14, 'n(S)'], ['B∩C', 5, 'n(M ∩ W)'], ['A∩B', 9, 'n(S ∩ M)'], ['A∩B∩C', 3, 'All three'], ['A∩C', 4, 'n(S ∩ W)'], ['A-(B∪C)', 4, 'Only S']],
    [['C-(A∪B)', 'Only W'], ['(A∩C)-B', 'S and W, not M'], ['B-(A∪C)', 'Only M']], 'Case study: 25 people each took at least one precaution. 15 used masks (M), 14 kept social distance (S), 5 used masks and hand-washing (W), 9 used S and M, 3 used all three, 4 used S and W, and 4 used only S. Find (i) only W (ii) S and W but not M (iii) only M.'),
  cntItem('Cricket, football, basketball (50)', 'Book', 3, ['Cricket', 'Football', 'Basket'], [['U', 50], ['A', 30, 'n(C)'], ['B', 25, 'n(F)'], ['C', 20, 'n(B)'], ['A∩B', 10, 'n(C ∩ F)'], ['B∩C', 12, 'n(F ∩ B)'], ['A∩C', 8, 'n(C ∩ B)'], ['A∩B∩C', 5, 'All three']],
    [['A∪B∪C', 'At least one'], ['#2', 'Exactly two'], ['(A∪B∪C)′', 'None']], '50 students: cricket 30, football 25, basketball 20; cricket and football 10, football and basketball 12, cricket and basketball 8, all three 5. How many play (i) at least one game (ii) exactly two (iii) none?'),
  cntItem('RBI case: UPI, wallets, cards', 'Book', 3, ['UPI', 'Wallet', 'Card'], [['A', 650, 'n(UPI)'], ['B', 520, 'n(Wallet)'], ['C', 480, 'n(Card)'], ['A∩B', 350, 'n(A ∩ B)'], ['A∩C', 280, 'n(A ∩ C)'], ['B∩C', 240, 'n(B ∩ C)'], ['A∩B∩C', 150, 'All three']],
    [['(A∪B)-C', 'UPI or wallet, not card'], ['C-(A∪B)', 'Only card'], ['(B∪C)-A', 'No UPI, but wallet or card'], ['#2', 'Exactly two'], ['A∪B∪C', 'At least one (check)']],
    'Case study (RBI digital payments survey of 1,000 young adults): UPI 650, wallets 520, cards 480; UPI & wallet 350, UPI & card 280, wallet & card 240, all three 150. Find (i) UPI or wallet but not card (ii) only card (iii) no UPI but at least one other method (iv) exactly two methods.',
    'Payment companies size their markets this way: 110 card-only users cannot be reached by a UPI offer, while 280 non-UPI users are the UPI app’s growth target.',
    {post:['Check: the seven regions add to 930, so non-users = 1,000 − 930 = 70. (The book prints 80; none of the four answers uses that figure.)'], ansTxt:'(i) <b>450</b> (ii) <b>110</b> (iii) <b>280</b> (iv) <b>420</b>'}),
  cntItem('NEP electives: AI, FinLit, EVS', 'Book', 3, ['AI', 'FinLit', 'EVS'], [['A', 280, 'n(AI)'], ['B', 240, 'n(FL)'], ['C', 200, 'n(ES)'], ['A∩B', 110, 'n(A ∩ B)'], ['A∩C', 90, 'n(A ∩ C)'], ['B∩C', 70, 'n(B ∩ C)'], ['A∩B∩C', 40, 'All three']],
    [['(A∪B)-C', 'AI or FL, not ES'], ['B-(A∪C)', 'Only FL'], ['(B∪C)-A', 'At least one, not AI'], ['#2', 'Exactly two'], ['A∪B∪C', 'At least one (check)']],
    'Case study (NEP electives, 600 students): AI 280, Financial Literacy 240, Environmental Science 200; AI & FL 110, AI & ES 90, FL & ES 70, all three 40. Find (i) AI or FL but not ES (ii) only FL (iii) at least one course but not AI (iv) exactly two courses.', null,
    {post:['Check: the seven regions add to 490, so students in no course = 600 − 490 = 110. (The book prints 150; the four answers do not use it.)'], ansTxt:'(i) <b>290</b> (ii) <b>100</b> (iii) <b>210</b> (iv) <b>150</b>'}),
  cntItem('Inclusion–exclusion for three sets', 'Core', 3, ['A', 'B', 'C'], [['A', 18], ['B', 20], ['C', 15], ['A∩B', 7], ['B∩C', 6], ['A∩C', 5], ['A∩B∩C', 3]], [['A∪B∪C', 'n(A ∪ B ∪ C)'], ['A-(B∪C)', 'Only A']],
    'n(A) = 18, n(B) = 20, n(C) = 15, n(A ∩ B) = 7, n(B ∩ C) = 6, n(A ∩ C) = 5, n(A ∩ B ∩ C) = 3. Find n(A ∪ B ∪ C) and the number in A only.', null,
    {pre:['Formula: n(A ∪ B ∪ C) = 18 + 20 + 15 − 7 − 6 − 5 + 3 = 38. Check it with the regions.']}),
  cntItem('Three sales channels (500 customers)', 'Commerce', 3, ['App', 'Web', 'Store'], [['U', 500, 'Customers'], ['A', 260, 'n(App)'], ['B', 210, 'n(Web)'], ['C', 180, 'n(Store)'], ['A∩B', 90, 'App & Web'], ['B∩C', 60, 'Web & Store'], ['A∩C', 70, 'App & Store'], ['A∩B∩C', 30, 'All three']],
    [['#1', 'Exactly one channel'], ['C-(A∪B)', 'Store only'], ['(A∪B∪C)′', 'Inactive this year']], 'A retailer’s 500 customers: 260 bought on the app, 210 on the website, 180 in the store; app & web 90, web & store 60, app & store 70, all three 30. How many used exactly one channel? Store only? None (inactive)?',
    'Store-only customers (80) are the ones to lose if a branch closes; the 40 inactive customers get a win-back offer; the 30 who use all three are the brand’s champions.'),
  cntItem('Bank cross-sell: card, loan, insurance', 'Commerce', 3, ['Card', 'Loan', 'Insure'], [['U', 900, 'Customers'], ['A', 420, 'n(Card)'], ['B', 300, 'n(Loan)'], ['C', 260, 'n(Insurance)'], ['A∩B', 120, 'Card & Loan'], ['B∩C', 80, 'Loan & Ins.'], ['A∩C', 100, 'Card & Ins.'], ['A∩B∩C', 40, 'All three']],
    [['C-(A∪B)', 'Insurance only'], ['#1', 'Exactly one product'], ['(A∪B∪C)′', 'None of the three']], 'A bank has 900 savings customers: 420 have its credit card, 300 a loan, 260 an insurance policy; card & loan 120, loan & insurance 80, card & insurance 100, all three 40. How many hold only insurance, exactly one product, and none of the three?',
    'Banks track “products per customer”. The 180 customers with none of the three are the cheapest people to sell to: the bank already knows them.'),
  cntItem('Market survey: who uses none?', 'Exam', 3, ['A', 'B', 'C'], [['U', 100], ['A', 45], ['B', 38], ['C', 30], ['A∩B', 12], ['B∩C', 10], ['A∩C', 8], ['A∩B∩C', 5]], [['A∪B∪C', 'At least one brand'], ['(A∪B∪C)′', 'None'], ['#2', 'Exactly two']],
    'A survey of 100 people: 45 use brand A, 38 brand B, 30 brand C; A & B 12, B & C 10, A & C 8, all three 5. How many use (i) at least one brand (ii) none (iii) exactly two?'),
  cntItem('Exactly one, from the pairs', 'Exam', 3, ['A', 'B', 'C'], [['U', 60], ['A', 30], ['B', 25], ['C', 20], ['A∩B', 9], ['B∩C', 7], ['A∩C', 6], ['A∩B∩C', 2]], [['#1', 'Exactly one'], ['#3', 'All three'], ['(A∪B∪C)′', 'None']],
    '60 shoppers: 30 bought fruit (A), 25 vegetables (B), 20 dairy (C); A & B 9, B & C 7, A & C 6, all three 2. How many bought exactly one type? None?')];
RF.count2 = () => `
<section class="panel">${secHead('count2', 'When two groups overlap, adding their sizes counts the overlap twice. Fill the Venn regions one at a time and the double-count disappears.')}
 ${bigIdea('<b>n(A ∪ B) = n(A) + n(B) − n(A ∩ B)</b>. Only A = n(A) − n(A ∩ B); neither = n(U) − n(A ∪ B). For disjoint sets n(A ∪ B) = n(A) + n(B). The safest method is the Venn method: start from the region you know (usually the overlap) and work outwards, so every region is filled exactly once.')}
 ${player('c2', 'fill one region at a time')}
 <div class="two"><div id="c2G"></div><div id="c2R"></div></div>
 ${xbox('c2', {items:C2_ITEMS, gen:() => drillNext('count2'), load:it => playLoop('c2', 5, t => cntScene('c2', it, t), 1)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Reach, not impressions', 'Two ads seen by 50,000 and 80,000 with 20,000 overlap reach 1,10,000 people, not 1,30,000. Every media plan reports n(A ∪ B).')}
 ${bizCard('Data-quality check', 'If a dashboard says 400 of 500 owners use A, 200 use B and 50 use both, then n(A ∪ B) = 550 > 500: the data has a bug (duplicate rows, a wrong filter). Catch it before presenting.')}
 ${bizCard('Cash-only customers', '200 customers, 150 UPI, 90 card, 60 both: (UPI ∪ Card)′ = 20 still pay cash. That number decides how much change the till must keep.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'n(A) = 30, n(B) = 25, n(A ∩ B) = 10. n(A ∪ B) =', opts:['45', '55', '65', '35'], a:0, why:'30 + 25 − 10 = 45.'})}
 ${tryM({q:'In a class of 40, 25 play chess and 20 play carrom, and everyone plays at least one. How many play both?', opts:['5', '15', '45', '0'], a:0, why:'25 + 20 − 40 = 5.'})}
 ${tryM({q:'1,000 consumers: 720 like A, 450 like B. At least how many like both?', opts:['170', '270', '450', '0'], a:0, why:'720 + 450 − 1,000 = 170 (the outside cannot go below 0).'})}
 ${drillBox('count2')}
 ${traps(['Adding n(A) + n(B) for groups that overlap.', '“Only A” is n(A) − n(A ∩ B), not n(A).', '“Neither” uses n(U); without U you cannot find it.', 'Least overlap = n(A) + n(B) − n(U), and it is “at least”, so the answer is a bound (≥).'])}</section>`;
RF.count3 = () => `
<section class="panel">${secHead('count3', 'Three overlapping groups make 8 regions. Start at the centre (all three), then the three “two only” regions, then the “only one” regions, then outside.')}
 ${bigIdea('n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A ∩ B) − n(B ∩ C) − n(A ∩ C) + n(A ∩ B ∩ C). Exactly two = (sum of the pair overlaps) − 3 × (all three). Exactly one = (sum of the three “only” regions). The Venn method fills each region once: <b>centre → pairs (minus the centre) → singles → outside</b>.')}
 ${player('c3', 'fill from the centre outwards')}
 <div class="two"><div id="c3G"></div><div id="c3R"></div></div>
 ${xbox('c3', {items:C3_ITEMS, gen:() => drillNext('count3'), load:it => playLoop('c3', 7, t => cntScene('c3', it, t), 1)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Channel mix', 'App, website and store: the 8 regions are 8 customer types. A retailer sizes each one before deciding which channel to invest in or close.')}
 ${bizCard('Products per customer', 'For a bank, card ∩ loan ∩ insurance customers are the most loyal; “exactly one product” customers are the cross-sell list; (A ∪ B ∪ C)′ are untapped.')}
 ${bizCard('Survey checks', 'If the 7 inner regions add to more than the number surveyed, or any region comes out negative, the survey data is wrong. The RBI and NEP cases in the book both fail this check on the “none” figure.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'n(A ∩ B) = 11 and n(A ∩ B ∩ C) = 3. Then n(A ∩ B ∩ C′) =', opts:['8', '14', '11', '3'], a:0, why:'The A ∩ B lens contains the centre: 11 − 3 = 8.'})}
 ${tryM({q:'Pair overlaps 10, 12, 8 and all three = 5. Exactly two =', opts:['15', '30', '25', '20'], a:0, why:'(10 + 12 + 8) − 3 × 5 = 15.'})}
 ${drillBox('count3')}
 ${traps(['Writing n(A ∩ B) in the “A and B only” region: subtract the centre first.', 'Forgetting + n(A ∩ B ∩ C) at the end of the three-set formula.', '“At least one” is the union; “exactly one” leaves out every overlap.'])}</section>`;

/* =========================================================================================
   7 · ORDERED PAIRS & A × B
   ========================================================================================= */
const pT = ([a, b]) => `(${elT(a)}, ${elT(b)})`;
const fmtP = L => L.length ? '{' + L.map(pT).join(', ') + '}' : '∅';
const cross = (A, B) => { const o = []; A.forEach(a => B.forEach(b => o.push([a, b]))); return o; };
const hasP = (L, p) => L.some(q => q[0] === p[0] && q[1] === p[1]);
function prodAns(d){
  if (d.kind === 'pairs'){ const A = uniq(d.given.map(p => p[0])), B = uniq(d.given.map(p => p[1])); return d.ask === 'A' ? A : d.ask === 'B' ? B : cross(A, B).filter(p => !hasP(d.given, p)); }
  const AB = cross(d.A, d.B);
  return {list:AB, rev:cross(d.B, d.A), n:AB.length, nrel:2 ** AB.length, cap:AB.filter(p => hasP(cross(d.B, d.A), p)), minus:AB.filter(p => !hasP(d.R || [], p))}[d.ask];
}
const prodTxt = (d, r) => Array.isArray(r) ? (r.length && Array.isArray(r[0]) ? fmtP(r) : fmtS(r)) : nI(r);
function prodItem(t, tag, d, q, pre, biz){
  d = Object.assign({kind:'prod'}, d); const res = prodAns(d);
  const auto = d.kind === 'pairs' ? [] : d.ask === 'n' ? [`n(A × B) = n(A) × n(B) = ${d.A.length} × ${d.B.length}.`] : d.ask === 'nrel' ? [`n(A × B) = ${d.A.length} × ${d.B.length} = ${d.A.length * d.B.length}.`, `A relation is any subset of A × B: 2<sup>${d.A.length * d.B.length}</sup> of them.`] : [];
  const lead = d.kind === 'pairs' ? 'A is the set of first entries and B the set of second entries; each element is written once.' : d.ask === 'rev' ? 'In B × A the first entry of every pair comes from B.' : d.ask === 'cap' || d.ask === 'minus' ? 'Write the pairs of each set first, then compare them pair by pair (order inside a pair matters).' : 'Take each element of A in turn and pair it with every element of B, first entry from A.';
  const S = [...pre, ...auto];
  return I(t, tag, d, res, q, fin(S.length ? S : [lead], `<b>${prodTxt(d, res)}</b>`), biz);
}
function prodScene(it, t){
  const d = it.d, G = $('#prG'), R = $('#prR');
  if (d.kind === 'py'){ G.innerHTML = `<div class="figbox" style="font-family:var(--f-mono);font-size:17px;text-align:center;padding:16px 0">(${d.match.map(m => m[0]).join(', ')}) = (${d.match.map(m => m[1]).join(', ')})</div>
      <div class="two" style="max-width:520px;margin:0 auto">${d.match.map((m, i) => `<div class="setbox" style="text-align:center;opacity:${t > (i + 1) / (d.match.length + 1) ? 1 : 0.25}"><span class="lbl">${i ? 'second' : 'first'} = ${i ? 'second' : 'first'}</span><br>${m[0]} = ${m[1]}</div>`).join('')}</div>`;
    R.innerHTML = '<p class="note">Two ordered pairs are equal only when the first entries are equal <b>and</b> the second entries are equal. That gives one equation for each entry.</p>'; return; }
  const A = d.kind === 'pairs' ? prodAns({kind:'pairs', given:d.given, ask:'A'}) : d.ask === 'rev' ? d.B : d.A, B = d.kind === 'pairs' ? prodAns({kind:'pairs', given:d.given, ask:'B'}) : d.ask === 'rev' ? d.A : d.B;
  const all = cross(A, B), N = all.length, k = Math.min(N, Math.floor(t * (N + 0.999))), mark = d.kind === 'pairs' ? d.given : d.ask === 'minus' ? d.R : d.ask === 'cap' ? cross(d.B, d.A) : [];
  const cw = Math.max(46, Math.min(78, 520 / (B.length + 1))), ch = 34, W = cw * (B.length + 1) + 10, H = ch * (A.length + 1) + 10;
  let s = `<svg class="figbox" viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${Math.min(560, W)}px;height:auto;display:block;margin:0 auto" role="img" aria-label="grid of ordered pairs">`;
  B.forEach((b, j) => s += `<text x="${cw * (j + 1.5)}" y="22" text-anchor="middle" style="font:700 15px var(--f-mono);fill:var(--a2)">${elT(b)}</text>`);
  A.forEach((a, i) => { s += `<text x="${cw / 2}" y="${ch * (i + 1.5) + 5}" text-anchor="middle" style="font:700 15px var(--f-mono);fill:var(--a1)">${elT(a)}</text>`;
    B.forEach((b, j) => { const idx = i * B.length + j, on = idx < k, cur = idx === k - 1, mk = hasP(mark, [a, b]);
      s += `<rect x="${cw * (j + 1) + 3}" y="${ch * (i + 1) + 3}" width="${cw - 6}" height="${ch - 6}" rx="6" style="fill:${on ? (mk ? 'color-mix(in srgb,var(--a3) 30%,transparent)' : 'color-mix(in srgb,var(--a1) 16%,transparent)') : 'transparent'};stroke:${cur ? 'var(--a3)' : 'var(--line)'};stroke-width:${cur ? 2.5 : 1}"/>`;
      if (on) s += `<text x="${cw * (j + 1.5)}" y="${ch * (i + 1.5) + 4}" text-anchor="middle" style="font:${cw < 60 ? 11 : 12.5}px var(--f-mono);fill:var(--ink)">${pT([a, b])}</text>`; }); });
  G.innerHTML = s + `<text x="6" y="22" style="font:12px var(--f-body);fill:var(--muted)">${d.ask === 'rev' ? 'B↓ A→' : 'A↓ B→'}</text></svg>`;
  R.innerHTML = `<div class="stats-row">${stat('n(A)', A.length, 'a1')}${stat('n(B)', B.length, 'a2')}${stat('pairs so far', `${k} / ${N}`)}${stat('relations A → B', N <= 20 ? nI(2 ** N) : '2<sup>' + N + '</sup>', 'a3')}</div>
   <p class="note" style="margin:6px 0 0">${k < N ? 'The first entry comes from the first set, the second from the second set: like an odometer, the second entry runs through all its values before the first moves on.' : `${N} pairs in all = ${A.length} × ${B.length}. ${mark.length ? 'Purple cells: the pairs named in the question.' : ''}`}</p>`;
}
const ZR = [['R', 'A'], ['R', 'S'], ['A', 'H'], ['S', 'H'], ['S', 'U'], ['H', 'U'], ['U', 'R']];
const PR_ITEMS = () => [
  prodItem('A × B for {a, b, c} × {1, 2}', 'Book', {A:['a', 'b', 'c'], B:[1, 2], ask:'list'}, 'A = {a, b, c}, B = {1, 2}. Find A × B.', ['Pair each element of A (first) with each element of B (second): 3 × 2 = 6 pairs.']),
  prodItem('B × A: is it the same?', 'Book', {A:['a', 'b', 'c'], B:[1, 2], ask:'rev'}, 'Same sets. Find B × A. Is A × B = B × A?', ['Now the first entry comes from B.', 'Same number of pairs (6), but (a, 1) ≠ (1, a), so A × B ≠ B × A.']),
  prodItem('{2, 3} × {4, 5} and its subsets', 'Book', {A:[2, 3], B:[4, 5], ask:'nrel'}, 'A = {2, 3}, B = {4, 5}. Write A × B and find the number of subsets of A × B.', ['A × B = {(2, 4), (2, 5), (3, 4), (3, 5)}.']),
  prodItem('Find A and B from A × B', 'Book', {kind:'pairs', given:[['a', 'x'], ['a', 'y'], ['b', 'x'], ['b', 'y']], ask:'A'}, 'A × B = {(a, x), (a, y), (b, x), (b, y)}. Find A and B.', ['A = the set of first entries; B = the set of second entries = {x, y}.']),
  prodItem('Some elements of A × B: the rest', 'Book', {kind:'pairs', given:[[-1, 1], [2, 3], [1, 0], [2, 1]], ask:'rest'}, '(−1, 1), (2, 3), (1, 0), (2, 1) are some elements of A × B, and A and B have no other elements. Find A, B and the remaining elements of A × B.',
    ['First entries: A = {−1, 2, 1}. Second entries: B = {1, 3, 0}.', 'A × B has 3 × 3 = 9 pairs; 4 are given, so 5 remain.']),
  prodItem('B × A given: which is A?', 'Book', {kind:'pairs', given:[['a', 1], ['a', 5], ['b', 1], ['b', 5]], ask:'B'}, 'B × A = {(a, 1), (a, 5), (b, 1), (b, 5)}. Then (a) A = {1, 5}, B = {a, b} (b) A = {a, b}, B = {1, 5} (c) A = {a, b, 1, 5}, B = {a, b} (d) A = B = {a, b, 1, 5}',
    ['In B × A the <b>first</b> entries come from B: B = {a, b}.', 'The second entries come from A: A = {1, 5}, option (a).', 'Answer: A = <b>{1, 5}</b>, B = {a, b}: option (a)']),
  prodItem('(A × B) ∩ (B × A)', 'Book', {A:[1, 2, 3], B:[2, 3, 4], ask:'cap'}, 'A = {1, 2, 3}, B = {2, 3, 4}. Find (A × B) ∩ (B × A).', ['A pair is in both only if each entry is in A ∩ B = {2, 3}.', 'So the answer is (A ∩ B) × (A ∩ B), option (d).']),
  pyItem('(2x, y − 3) = (2, 1)', 'Book', '[[x, y] for x in range(-20, 21) for y in range(-20, 21) if (2 * x, y - 3) == (2, 1)]', [[1, 4]], 'If (2x, y − 3) = (2, 1), find x and y.',
    ['First entries: 2x = 2, so x = 1.', 'Second entries: y − 3 = 1, so y = 4.', 'Answer: <b>x = 1, y = 4</b>'], null, {match:[['2x', '2'], ['y − 3', '1']]}),
  pyItem('(x² − 4x, y² − y) = (−4, 6)', 'Book', 'sorted([x, y] for x in range(-20, 21) for y in range(-20, 21) if (x * x - 4 * x, y * y - y) == (-4, 6))', [[2, -2], [2, 3]], 'If (x² − 4x, y² − y) = (−4, 6), find x and y.',
    ['x² − 4x = −4 ⇒ x² − 4x + 4 = 0 ⇒ (x − 2)² = 0 ⇒ x = 2.', 'y² − y = 6 ⇒ y² − y − 6 = 0 ⇒ (y − 3)(y + 2) = 0 ⇒ y = 3 or y = −2.', 'Answer: <b>x = 2; y = 3 or −2</b>'], null, {match:[['x² − 4x', M + '4'], ['y² − y', '6']]}),
  prodItem('Relations from {1, 2} to {3, 4, 5}', 'Book', {A:[1, 2], B:[3, 4, 5], ask:'nrel'}, 'A = {1, 2}, B = {3, 4, 5}. How many relations are there from A to B? (a) 32 (b) 64 (c) 16 (d) 8', [], null),
  prodItem('Smart-city routes still missing', 'Book', {A:['R', 'A', 'S'], B:['H', 'U'], ask:'minus', R:ZR}, 'Case study: zones Z = {R, A, S, H, U} with direct routes Route = {(R, A), (R, S), (A, H), (S, H), (S, U), (H, U), (U, R)}. B = {R, A, S}, C = {H, U}. Which pairs of B × C are not yet routes?',
    ['B × C = {(R, H), (R, U), (A, H), (A, U), (S, H), (S, U)}: 6 pairs.', 'Already in Route: (A, H), (S, H), (S, U).'], 'Planning new delivery routes is exactly B × C minus the existing relation: every pair still missing is a lane to price.'),
  prodItem('Product codes: sizes × colours', 'Commerce', {A:['S', 'M', 'L'], B:['Red', 'Blue', 'Black', 'White'], ask:'n'}, 'A T-shirt comes in sizes {S, M, L} and colours {Red, Blue, Black, White}. Each (size, colour) pair needs its own SKU code. How many codes?', [],
    'Every SKU is an ordered pair (size, colour); the catalogue is A × B. Adding one size adds a whole row of 4 SKUs to the stock sheet.'),
  prodItem('Delivery lanes: cities × warehouses', 'Commerce', {A:['Chennai', 'Mumbai'], B:['W1', 'W2', 'W3'], ask:'list'}, 'A company ships from 2 cities {Chennai, Mumbai} to 3 warehouses {W1, W2, W3}. List every possible lane (city, warehouse).', [],
    'The freight rate card is a table with one row per element of A × B. The lanes actually used form a relation, a subset of it.'),
  prodItem('Customers × products: rows in a join', 'Commerce', {A:['C1', 'C2', 'C3', 'C4', 'C5'], B:['P1', 'P2', 'P3', 'P4', 'P5', 'P6'], ask:'n'}, 'A database “cross join” of a customer table (5 rows) with a product table (6 rows) returns every (customer, product) pair. How many rows?', [],
    'A cross join is literally A × B. Recommendation engines start from it and keep the pairs a customer is likely to buy: a relation.'),
  prodItem('Number of relations: n(A) = 3, n(B) = 4', 'Exam', {A:[1, 2, 3], B:['a', 'b', 'c', 'd'], ask:'nrel'}, 'n(A) = 3, n(B) = 4. Find n(A × B) and the number of relations from A to B.', [])];
RF.prod = () => `
<section class="panel">${secHead('prod', 'An ordered pair (a, b) cares about order. A × B collects every pair with first entry from A and second from B.')}
 ${bigIdea('(a, b) = (c, d) ⇔ a = c <b>and</b> b = d. A × B = {(a, b) : a ∈ A, b ∈ B}; n(A × B) = n(A) · n(B). In general A × B ≠ B × A (but they have the same size). A <b>relation</b> from A to B is any subset of A × B, so there are 2<sup>n(A)·n(B)</sup> relations.')}
 ${player('pr', 'fill the grid of pairs')}
 <div class="two"><div id="prG"></div><div id="prR"></div></div>
 ${xbox('pr', {items:PR_ITEMS, gen:() => drillNext('prod'), load:it => playLoop('pr', 5, t => prodScene(it, t), 1)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('SKUs are ordered pairs', '(M, Blue) and (Blue, M) are not two shirts, but (size, colour) must always be read in the same order. 3 sizes × 4 colours = 12 SKUs; the stock sheet is the grid above.')}
 ${bizCard('Price grids and rate cards', 'Courier rates by (zone, weight slab), insurance premium by (age band, cover): every two-way table in business is indexed by A × B.')}
 ${bizCard('Database joins', 'A cross join of 5 customers and 6 products returns 30 rows; filtering it (“bought in the last 30 days”) keeps a relation. SQL is set theory with ordered pairs.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'n(A) = 4, n(B) = 3. n(A × B) =', opts:['12', '7', '64', '81'], a:0, why:'4 × 3.'})}
 ${tryM({q:'If (x + 1, 3) = (5, y − 2), then', opts:['x = 4, y = 5', 'x = 5, y = 3', 'x = 4, y = 1', 'x = 6, y = 5'], a:0, why:'x + 1 = 5 and 3 = y − 2.'})}
 ${tryM({q:'A = {1, 2}, B = {x}. Which is true?', opts:['A × B ≠ B × A', 'A × B = B × A', 'n(A × B) = 3', 'A × B = ∅'], a:0, why:'(1, x) is in A × B but not in B × A, which has (x, 1).'})}
 ${drillBox('prod')}
 ${traps(['Writing (b, a) in A × B: the first entry must come from A.', 'n(A × B) is a product, not a sum.', 'Relations from A to B: 2<sup>pq</sup>, not 2<sup>p + q</sup>.', 'If A or B is ∅, then A × B = ∅.'])}</section>`;

/* =========================================================================================
   8 · RELATIONS: ARROWS, DOMAIN, RANGE
   ========================================================================================= */
const relPairs = d => d.R || cross(d.A, d.B || d.A).filter(([x, y]) => runRule2(d.rule, x, y));
function relAns1(d, a){ const R = relPairs(d), A = d.A, B = d.B || d.A;
  return a === 'roster' ? R : a === 'dom' ? A.filter(x => R.some(p => p[0] === x)) : a === 'rng' ? B.filter(y => R.some(p => p[1] === y)) : a === 'n' ? R.length : a === 'unused' ? B.filter(y => !R.some(p => p[1] === y)) : a === 'fn' ? A.every(x => R.filter(p => p[0] === x).length === 1) : null; }
const relAns = d => Array.isArray(d.ask) ? d.ask.map(a => relAns1(d, a)) : relAns1(d, d.ask);
const RELW = {roster:'R', dom:'Domain', rng:'Range', n:'n(R)', unused:'Co-domain − range', fn:'Is it a function?'};
function relItem(t, tag, d, q, pre, biz){
  d = Object.assign({kind:'rel'}, d); const res = relAns(d), asks = [].concat(d.ask), vals = [].concat(Array.isArray(d.ask) ? res : [res]);
  const show = (a, v) => a === 'roster' ? fmtP(v) : a === 'n' ? nI(v) : a === 'fn' ? (v ? 'yes' : 'no') : fmtS(v);
  const R = relPairs(d), auto = d.R ? [] : [`Test every pair of ${d.B ? 'A × B' : 'A × A'} (${d.A.length} × ${(d.B || d.A).length} = ${d.A.length * (d.B || d.A).length} pairs) against the rule; ${R.length} pass.`];
  return I(t, tag, d, res, q, [...pre, ...auto, 'Answer: ' + asks.map((a, i) => `${RELW[a]} = <b>${show(a, vals[i])}</b>`).join('; ')], biz);
}
function relScene(it, t){
  const d = it.d, A = d.A, B = d.B || d.A, all = cross(A, B), N = all.length, R = relPairs(d), k = Math.min(N, Math.floor(t * (N + 0.999)));
  const n = Math.max(A.length, B.length), gap = n > 10 ? 21 : 28, H = n * gap + 56, xl = 100, xr = 330, yA = i => 40 + (i + 0.5) * gap + (n - A.length) * gap / 2, yB = j => 40 + (j + 0.5) * gap + (n - B.length) * gap / 2;
  const done = all.slice(0, k).filter(p => hasP(R, p)), cur = k && k <= N ? all[k - 1] : null, curOk = cur && hasP(R, cur);
  let s = `<svg viewBox="0 0 430 ${H}" style="width:100%;max-width:440px;height:auto;display:block;margin:0 auto" role="img" aria-label="arrow diagram"><defs><marker id="rah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--a1)"/></marker></defs>`;
  s += `<ellipse cx="${xl}" cy="${40 + n * gap / 2}" rx="52" ry="${n * gap / 2 + 14}" style="fill:color-mix(in srgb,var(--a1) 7%,transparent);stroke:var(--a1);stroke-width:2"/><ellipse cx="${xr}" cy="${40 + n * gap / 2}" rx="52" ry="${n * gap / 2 + 14}" style="fill:color-mix(in srgb,var(--a2) 7%,transparent);stroke:var(--a2);stroke-width:2"/>`;
  s += `<text x="${xl}" y="20" text-anchor="middle" style="font:700 15px var(--f-body);fill:var(--a1)">${d.nmA || 'A'}</text><text x="${xr}" y="20" text-anchor="middle" style="font:700 15px var(--f-body);fill:var(--a2)">${d.nmB || (d.B ? 'B' : 'A')} ${t >= 0.999 && !d.noCod ? '(co-domain)' : ''}</text>`;
  const ln = ([x, y], cls) => { const i = A.indexOf(x), j = B.indexOf(y); return `<line x1="${xl + 30}" y1="${yA(i)}" x2="${xr - 32}" y2="${yB(j)}" style="${cls}"/>`; };
  done.forEach(p => s += ln(p, 'stroke:var(--a1);stroke-width:1.8' + '" marker-end="url(#rah)'));
  if (cur && !curOk) s += ln(cur, 'stroke:var(--neg);stroke-width:1.5;stroke-dasharray:4 4');
  if (cur && curOk) s += ln(cur, 'stroke:var(--a3);stroke-width:3');
  const dom = A.filter(x => done.some(p => p[0] === x)), rng = B.filter(y => done.some(p => p[1] === y));
  A.forEach((x, i) => s += `<text x="${xl}" y="${yA(i) + 5}" text-anchor="middle" style="font:${dom.includes(x) ? 700 : 400} 14px var(--f-mono);fill:${dom.includes(x) ? 'var(--a1)' : 'var(--ink)'}">${elT(x)}</text>`);
  B.forEach((y, j) => s += `<text x="${xr}" y="${yB(j) + 5}" text-anchor="middle" style="font:${rng.includes(y) ? 700 : 400} 14px var(--f-mono);fill:${rng.includes(y) ? 'var(--a2)' : 'var(--muted)'}">${elT(y)}</text>`);
  $('#rlG').innerHTML = s + '</svg>';
  $('#rlR').innerHTML = `<div class="lbl">${d.R ? 'Pairs given' : 'Rule: ' + (d.ruleTxt || d.rule)}</div>
   <p class="note" style="margin:4px 0">${cur ? `${pT(cur)}: ${curOk ? 'in R → arrow' : 'not in R'}` : 'Press ▶ Play: every pair is tested.'}</p>
   <div class="setbox" style="font-size:13.5px">R = ${done.length ? fmtP(done) : '∅'}${k < N ? ' …' : ''}</div>
   <div class="stats-row" style="margin-top:8px">${stat('tested', `${k} / ${N}`)}${stat('n(R)', done.length, 'a3')}${stat('domain', dom.length ? fmtS(dom) : '∅', 'a1')}${stat('range', rng.length ? fmtS(rng) : '∅', 'a2')}</div>`;
}
const RL_ITEMS = () => [
  relItem('x > y on {1, …, 6}', 'Book', {A:range(1, 6), rule:'x > y', ruleTxt:'x > y', ask:['n', 'dom', 'rng']}, 'A = {1, 2, 3, 4, 5, 6}, R = {(x, y) : x > y} on A. Find n(R), the domain and the range.', ['No element of A is smaller than 1, so 1 is not in the domain; no element is bigger than 6, so 6 is not in the range.', 'Count: x = 2 gives 1 pair, x = 3 gives 2, …, x = 6 gives 5: 1 + 2 + 3 + 4 + 5 = 15.']),
  relItem('x − y odd, A = {1, 2, 3, 6}', 'Book', {A:[1, 2, 3, 6], B:[2, 4, 8], rule:'(x - y) % 2 !== 0', ruleTxt:'x − y is odd', ask:'roster'}, 'A = {1, 2, 3, 6}, B = {2, 4, 8}; R = {(x, y) : x − y is odd}. Write R in roster form.', ['Every y is even, so x − y is odd exactly when x is odd: x = 1 or 3.']),
  relItem('y = x + 7, x < 5', 'Book', {A:[1, 2, 3, 4], B:range(1, 12), rule:'y === x + 7', ruleTxt:'y = x + 7', ask:'roster', noCod:true}, 'R = {(x, y) : y = x + 7, x a natural number less than 5}. Write R in roster form.', ['x = 1, 2, 3, 4 give y = 8, 9, 10, 11.']),
  relItem('“x divides y” on {1, 2, 3, 4, 5, 8}', 'Book', {A:[1, 2, 3, 4, 5, 8], rule:'y % x === 0', ruleTxt:'x divides y', ask:['n', 'rng']}, 'A = {1, 2, 3, 4, 5, 8}; R = {(x, y) : x divides y} on A. How many pairs are in R? Find its range.', ['1 divides all 6; 2 divides 2, 4, 8; 3: 3; 4: 4, 8; 5: 5; 8: 8.', 'Every element divides itself, so the range is all of A.']),
  relItem('Arrows 7 → 4, 8 → 5, 9 → 6', 'Book', {A:[7, 8, 9], B:[4, 5, 6, 7], rule:'y === x - 3', ruleTxt:'y = x − 3', ask:['roster', 'rng']}, 'An arrow diagram from A = {7, 8, 9} to B = {4, 5, 6, 7} has arrows 7 → 4, 8 → 5, 9 → 6. Write the rule (set-builder form), the roster form and the range.', ['Each arrow goes down by 3: R = {(x, y) : y = x − 3}.', '7 ∈ B has no arrow coming in, so it is in the co-domain but not in the range.']),
  relItem('(x, x²) for primes below 12', 'Book', {A:[2, 3, 5, 7, 11], B:[4, 9, 25, 49, 121], rule:'y === x * x', ruleTxt:'y = x²', ask:'roster'}, 'Write R = {(x, x²) : x is a prime number less than 12} in roster form.', ['Primes below 12: 2, 3, 5, 7, 11.']),
  relItem('a − b even on {1, 2, 3, 4}', 'Book', {A:[1, 2, 3, 4], rule:'(x - y) % 2 === 0', ruleTxt:'a − b is even', ask:'n'}, 'R = {(a, b) : a − b is even} on A = {1, 2, 3, 4}. How many elements does R have? (a) 6 (b) 8 (c) 10 (d) 12', ['a − b is even when a and b are both odd (2 × 2 = 4 pairs) or both even (4 pairs).', 'Answer: n(R) = <b>8</b>, option (b)']),
  relItem('4x − y = 0 on {1, …, 16}', 'Book', {A:range(1, 16), rule:'4 * x - y === 0', ruleTxt:'4x − y = 0', ask:['dom', 'rng']}, 'A = {1, 2, …, 16}; R = {(x, y) : 4x − y = 0} from A to A. Find its domain, co-domain and range.', ['y = 4x must stay ≤ 16, so x = 1, 2, 3, 4.', 'Co-domain = A = {1, …, 16}; the range is only the multiples of 4 that are hit.']),
  relItem('x² = y² on {−2, …, 2}', 'Book', {A:range(-2, 2), rule:'x * x === y * y', ruleTxt:'x² = y²', ask:'roster'}, 'R = {(x, y) : x² = y²} on Z. Write the part of R with x, y ∈ {−2, −1, 0, 1, 2} in roster form.', ['x² = y² ⇔ y = x or y = −x.', 'Both kinds of pair belong to R. (The book key prints R = {(x, −x)}, which misses pairs such as (1, 1).)']),
  relItem('Which suppliers are unused?', 'Commerce', {A:['Rice', 'Oil', 'Dal', 'Soap'], B:['Agro', 'Bharat', 'Cauvery', 'Deccan'], R:[['Rice', 'Agro'], ['Oil', 'Bharat'], ['Dal', 'Agro'], ['Soap', 'Bharat'], ['Oil', 'Agro']], ask:['rng', 'unused'], nmA:'Products', nmB:'Vendors'},
    'A shop’s purchase records link products to vendors: Rice–Agro, Oil–Bharat, Dal–Agro, Soap–Bharat, Oil–Agro. The approved vendor list (co-domain) is {Agro, Bharat, Cauvery, Deccan}. Find the range and the approved vendors never used.', ['Range = the vendors that appear as second entries.'],
    'Range ⊆ co-domain. The approved vendors outside the range are paid for nothing yet (a review is due), and Oil has two vendors (a backup), so this relation is not a function.'),
  relItem('Employees → departments: a function?', 'Commerce', {A:['Anu', 'Ravi', 'Meena', 'Joseph'], B:['Sales', 'Accounts', 'HR'], R:[['Anu', 'Sales'], ['Ravi', 'Accounts'], ['Meena', 'Sales'], ['Joseph', 'HR']], ask:['fn', 'unused'], nmA:'Staff', nmB:'Depts'},
    'Each employee is posted to one department: Anu–Sales, Ravi–Accounts, Meena–Sales, Joseph–HR. Is this relation a function from staff to departments? Which department has nobody?', ['A function needs exactly one arrow from every element of the domain set. Two arrows may land on the same department.'],
    'Payroll needs exactly one department per employee (a function), but a department can have many staff. The foundation lab F7 (functions) builds on exactly this test.'),
  relItem('Discount slab as a relation', 'Commerce', {A:[400, 900, 1500, 2500], B:[0, 5, 10], rule:'y === 5 * ((x >= 1000) + (x >= 2000))', ruleTxt:'discount: 0% below ₹1,000, 5% from ₹1,000, 10% from ₹2,000', ask:'roster', nmA:'Bill ₹', nmB:'Disc. %'},
    'Bills of ₹400, ₹900, ₹1,500 and ₹2,500 get a discount of 0% below ₹1,000, 5% from ₹1,000 and 10% from ₹2,000. Write the relation {(bill, discount %)} in roster form.', ['₹400 and ₹900: 0%; ₹1,500: 5%; ₹2,500: 10%.'],
    'A slab table is a relation from bill values to rates. Because each bill gets exactly one rate, it is also a function: the billing software looks it up.'),
  relItem('Domain and range from a roster', 'Exam', {A:[1, 2, 3, 4], B:[2, 4, 6, 8], R:[[1, 2], [2, 4], [3, 6]], ask:['dom', 'rng']}, 'R = {(1, 2), (2, 4), (3, 6)} is a relation from A = {1, 2, 3, 4} to B = {2, 4, 6, 8}. Find its domain and range.', ['Domain = first entries; range = second entries.', '4 ∈ A and 8 ∈ B are not used.'])];
RF.rel = () => `
<section class="panel">${secHead('rel', 'A relation picks some pairs out of A × B by a rule. Watch every pair being tested; the arrows that survive are the relation.')}
 ${bigIdea('R ⊆ A × B. <b>Domain</b> = set of first entries actually used; <b>range</b> = set of second entries actually used; <b>co-domain</b> = all of B (so range ⊆ co-domain). A relation “on A” is a subset of A × A. Write it in roster form, set-builder form or as an arrow diagram. A <b>function</b> is a relation with exactly one arrow from every element of A (foundation lab F7).')}
 ${player('rl', 'test every pair')}
 <div class="two"><div id="rlG"></div><div id="rlR"></div></div>
 ${xbox('rl', {items:RL_ITEMS, gen:() => drillNext('rel'), load:it => playLoop('rl', 7, t => relScene(it, t), 1)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Range vs co-domain', 'Approved vendors = co-domain; vendors actually used = range. The gap is a procurement review list. The same idea: products listed vs products that sold.')}
 ${bizCard('Who reports to whom', '(employee, manager) pairs form a relation on the staff set. Its range is the set of managers; its domain everyone who has one.')}
 ${bizCard('Function or just a relation?', 'Product → price must be a function (one price each). Product → supplier is usually only a relation (two vendors for oil). Mixing them up breaks a billing system.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'R = {(1, a), (2, b), (2, c)} from {1, 2, 3} to {a, b, c, d}. The range is', opts:['{a, b, c}', '{a, b, c, d}', '{1, 2}', '{1, 2, 3}'], a:0, why:'Second entries actually used. d is in the co-domain only.'})}
 ${tryM({q:'How many relations are there on a set with 2 elements?', opts:['16', '4', '8', '2'], a:0, why:'A × A has 4 pairs: 2⁴ = 16 relations.'})}
 ${tryM({q:'Which relation from {1, 2, 3} to {4, 5} is a function?', opts:['{(1, 4), (2, 4), (3, 5)}', '{(1, 4), (1, 5), (2, 4), (3, 5)}', '{(1, 4), (2, 5)}', '{(4, 1), (5, 2), (5, 3)}'], a:0, why:'Each of 1, 2, 3 has exactly one arrow. The second gives 1 two arrows, the third leaves 3 out, the fourth goes the wrong way.'})}
 ${drillBox('rel')}
 ${traps(['Calling the co-domain the range.', 'Reversing a pair: (x, y) must satisfy the rule in that order (x > y is not y > x).', 'Forgetting pairs like (x, x) when the rule allows them.', 'A pair whose first entry is not in A (or second not in B) is not part of any relation from A to B.'])}</section>`;

/* =========================================================================================
   9 · AND, OR, NOT  ↔  ∩, ∪, ′
   reg[r] = count in region r of a two-set Venn (bit 0 = p true / in A, bit 1 = q true / in B)
   ========================================================================================= */
const lgRegions = e => [0, 1, 2, 3].filter(r => lgEval(lgParse(e), {p:!!(r & 1), q:!!(r & 2)}));
function wordItem(t, tag, d, q, pre, biz){
  d = Object.assign({kind:'word'}, d); const R = lgRegions(d.e), res = R.reduce((s, r) => s + d.reg[r], 0);
  const steps = [...pre, `In set language: ${d.phrase || ''} = <b>${d.sx}</b>, the region${R.length > 1 ? 's' : ''} ${R.map(r => regName(r, 2, d.nm || ['A', 'B'])).join(' + ') || '(none)'}.`,
    `Add those regions: ${R.map(r => nI(d.reg[r])).join(' + ') || '0'} = ${nI(res)}.`, ...(d.post || []), `Answer: <b>${d.ansT ? d.ansT(res) : nI(res)}</b>`];
  return I(t, tag, d, res, q, steps, biz);
}
function wordScene(it, t){
  const d = it.d, e = lgParse(d.e), i = Math.min(4, Math.floor(t * 4.999)), nm = d.nm || ['A', 'B'];
  const rows = ROWS2.map(([p, q]) => ({p, q, v:lgEval(e, {p, q}), r:(p ? 1 : 0) | (q ? 2 : 0)}));
  const shade = rows.slice(0, i).reduce((m, x) => x.v ? m | 1 << x.r : m, 0), hot = i && i <= 4 ? 1 << rows[i - 1].r : 0;
  $('#wdG').innerHTML = vennSVG({k:2, names:nm, shade, hot:i < 4 ? hot : 0, nums:Object.fromEntries([0, 1, 2, 3].map(r => [r, nI(d.reg[r])]))});
  $('#wdR').innerHTML = `<div class="atw"><table class="tt"><tr><th>p: in ${nm[0]}</th><th>q: in ${nm[1]}</th><th>${d.e}</th><th>region</th><th>count</th></tr>${rows.map((x, j) => `<tr class="${j === i - 1 && i < 5 ? 'hot' : j >= i ? 'dim' : ''}"><td class="${TF(x.p)}">${TF(x.p)}</td><td class="${TF(x.q)}">${TF(x.q)}</td><td class="${j < i ? TF(x.v) : ''}">${j < i ? TF(x.v) : '?'}</td><td style="font-family:var(--f-body)">${regName(x.r, 2, nm)}</td><td>${nI(d.reg[x.r])}</td></tr>`).join('')}</table></div>
   <p class="verdict">${i >= 4 ? `“${d.phrase || d.e}” = ${d.sx}: count = <b>${nI(lgRegions(d.e).reduce((s, r) => s + d.reg[r], 0))}</b>` : 'Each row of the truth table is one region of the Venn diagram. Rows marked T get shaded.'}</p>`;
}
const PAY = {nm:['UPI', 'Card'], reg:[20, 90, 30, 60]};
const WD_ITEMS = () => [
  wordItem('UPI and card', 'Core', Object.assign({e:'p∧q', sx:'A ∩ B', phrase:'UPI and card'}, PAY), 'A shop’s 200 customers: 60 use UPI and card, 90 use UPI only, 30 card only, 20 neither. How many use UPI <b>and</b> card?', ['“And” = both conditions true = ∩.']),
  wordItem('UPI or card', 'Core', Object.assign({e:'p∨q', sx:'A ∪ B', phrase:'UPI or card'}, PAY), 'A shop’s 200 customers: 60 use UPI and card, 90 UPI only, 30 card only, 20 neither. How many use UPI <b>or</b> card?', ['In maths “or” includes “both” (inclusive or) = ∪.']),
  wordItem('Not UPI', 'Core', Object.assign({e:'¬p', sx:'A′', phrase:'not UPI'}, PAY), 'A shop’s 200 customers: 60 use UPI and card, 90 UPI only, 30 card only, 20 neither. How many do <b>not</b> use UPI?', ['“Not” = complement ′.']),
  wordItem('UPI but not card', 'Core', Object.assign({e:'p∧¬q', sx:'A ∩ B′ = A − B', phrase:'UPI but not card'}, PAY), 'A shop’s 200 customers: 60 use UPI and card, 90 UPI only, 30 card only, 20 neither. How many use UPI <b>but not</b> card?', ['“But” means “and”. “UPI and not card”.']),
  wordItem('Neither UPI nor card', 'Core', Object.assign({e:'¬p∧¬q', sx:'A′ ∩ B′ = (A ∪ B)′', phrase:'neither UPI nor card'}, PAY), 'A shop’s 200 customers: 60 use UPI and card, 90 UPI only, 30 card only, 20 neither. How many use <b>neither</b> UPI <b>nor</b> card?', ['“Neither … nor” = not A and not B = (A ∪ B)′ by De Morgan.']),
  wordItem('Exactly one of the two', 'Core', Object.assign({e:'p⊕q', sx:'(A − B) ∪ (B − A)', phrase:'exactly one'}, PAY), 'A shop’s 200 customers: 60 use UPI and card, 90 UPI only, 30 card only, 20 neither. How many use <b>exactly one</b> of UPI and card (“either … or”, but not both)?', ['“Exactly one” is the exclusive or: in one set but not both.']),
  wordItem('Not both', 'Core', Object.assign({e:'¬(p∧q)', sx:'(A ∩ B)′ = A′ ∪ B′', phrase:'not both'}, PAY), 'A shop’s 200 customers: 60 use UPI and card, 90 UPI only, 30 card only, 20 neither. How many do <b>not</b> use <b>both</b>?', ['“Not both” is not the same as “neither”: it also includes people who use one of them.']),
  wordItem('Loan rule: who is rejected?', 'Commerce', {e:'¬(p∧q)', sx:'(A ∩ B)′ = A′ ∪ B′', phrase:'not (salaried and score ≥ 750)', nm:['Salaried', 'Score≥750'], reg:[80, 150, 120, 150]},
    'A bank approves a loan only if the applicant is salaried <b>and</b> has a credit score of at least 750. Of 500 applicants: 150 are both, 150 are salaried with a lower score, 120 have the score but are not salaried, 80 neither. How many are rejected?',
    ['Approved = A ∩ B. Rejected = not approved.'], 'Rejected = (A ∩ B)′ = A′ ∪ B′: “not salaried <b>or</b> low score”. The rejection letter must give the reason, which is exactly which part of A′ ∪ B′ the applicant falls in.'),
  wordItem('Die: even or greater than 3', 'Core', {e:'p∨q', sx:'A ∪ B', phrase:'even or greater than 3', nm:['Even', '> 3'], reg:[2, 1, 1, 2], post:['P(A ∪ B) = 4/6 = 2/3 (Class 11 Ch 9: an event is a set of outcomes).'], ansT:r => `${r} outcomes, P = 2/3`},
    'A die is rolled. A = “an even number”, B = “a number greater than 3”. How many outcomes are in “A or B”? (A = {2, 4, 6}, B = {4, 5, 6}.)', ['Regions: both = {4, 6} (2), only even = {2} (1), only > 3 = {5} (1), neither = {1, 3} (2).'], null),
  wordItem('A rule that holds: if online then UPI', 'Commerce', {e:'p→q', sx:'A′ ∪ B', phrase:'if online then UPI', nm:['Online', 'UPI'], reg:[40, 25, 70, 115]},
    'A store says “if a customer orders online, they pay by UPI”. 250 orders: 115 online with UPI, 25 online without UPI, 70 in-store with UPI, 40 in-store without UPI. For how many orders is the statement true?',
    ['“If p then q” is false only when p is true and q is false: online orders not paid by UPI.'], 'An auditor tests a policy “if online then UPI” by looking only for the exceptions p ∧ ¬q: here 25 orders break the rule; every other order agrees with it.'),
  wordItem('Neither… nor… (exam phrasing)', 'Exam', {e:'¬(p∨q)', sx:'(A ∪ B)′', phrase:'neither A nor B', nm:['Tea', 'Coffee'], reg:[15, 35, 20, 30]},
    'Of 100 people, 30 drink tea and coffee, 35 tea only, 20 coffee only. How many drink neither?', ['“Neither … nor” = ¬(p ∨ q) = (A ∪ B)′.'])];
RF.words = () => `
<section class="panel">${secHead('words', 'The small words of logic are set operations in disguise. Each row of a truth table is one region of a Venn diagram.')}
 ${bigIdea('<b>and</b> ↔ ∩ (∧) · <b>or</b> ↔ ∪ (∨, “or both” included) · <b>not</b> ↔ ′ (¬) · <b>but</b> = and · <b>neither … nor</b> = not A and not B = (A ∪ B)′ · <b>exactly one</b> = (A − B) ∪ (B − A). A statement p is true for the elements of its set; a truth table lists the four regions TT, TF, FT, FF.')}
 ${player('wd', 'one row of the truth table at a time')}
 <div class="two"><div id="wdG"></div><div id="wdR"></div></div>
 ${xbox('wd', {items:WD_ITEMS, gen:() => drillNext('words'), load:it => playLoop('wd', 5, t => wordScene(it, t), 1)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Spreadsheet formulas are logic', '=AND(B2="Salaried", C2>=750) is p ∧ q; =OR(…) is p ∨ q; =NOT(…) is ¬p. COUNTIFS counts the elements of an intersection.')}
 ${bizCard('“Or” in a contract', '“Discount for students or senior citizens” includes a student who is also a senior: inclusive or (∪). If only one is allowed, the rule must say “either … or …, but not both”.')}
 ${bizCard('Events in probability', 'Class 11 Ch 9: “A or B” is A ∪ B, “A and B” is A ∩ B, “not A” is A′. P(A ∪ B) = P(A) + P(B) − P(A ∩ B) is the counting formula of Section 5 divided by n(U).')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'“Customers who bought shoes but not socks” is', opts:['S ∩ K′', 'S ∪ K′', 'S′ ∩ K', '(S ∩ K)′'], a:0, why:'But = and; not socks = K′.'})}
 ${tryM({q:'¬(p ∨ q) is the same as', opts:['¬p ∧ ¬q', '¬p ∨ ¬q', 'p ∧ q', '¬p ∨ q'], a:0, why:'De Morgan for statements: “not (p or q)” = neither p nor q.'})}
 ${tryM({q:'p is true and q is false. Which is true?', opts:['p ∨ q', 'p ∧ q', '¬p', '¬p ∨ q'], a:0, why:'“or” needs only one true part.'})}
 ${drillBox('words')}
 ${traps(['Reading “or” as “one but not both”: in maths it is inclusive.', '“Not both” ≠ “neither”.', '“But” is just “and”.', 'For a count you need every region’s number; draw the Venn first.'])}</section>`;

/* =========================================================================================
   10 · IF–THEN: CONVERSE, INVERSE, CONTRAPOSITIVE
   ========================================================================================= */
function eqvItem(t, tag, d, q, pre, biz){
  d = Object.assign({kind:'equiv'}, d); const res = lgSame(d.a, d.b), A = lgCol(d.a), B = lgCol(d.b);
  const steps = [...pre, `Truth table (rows TT, TF, FT, FF): ${d.a} gives ${A.map(TF).join(' ')}; ${d.b} gives ${B.map(TF).join(' ')}.`,
    res ? `Answer: the columns match, so they are <b>equivalent</b>.` : `Answer: <b>not equivalent</b>; they differ in row ${['TT', 'TF', 'FT', 'FF'][A.findIndex((x, i) => x !== B[i])]}.`];
  return I(t, tag, d, res, q, steps, biz);
}
function tvItem(t, tag, d, q, pre, biz){
  d = Object.assign({kind:'tv'}, d); const res = lgEval(lgParse(d.e), d.vals);
  return I(t, tag, d, res, q, [...pre, `Answer: <b>${res ? 'true' : 'false'}</b>`], biz);
}
function ifScene(it, t){
  const d = it.d, cols = d.kind === 'tv' ? [d.e] : [d.a, d.b], i = Math.min(4, Math.floor(t * 4.999));
  const rowHit = d.kind === 'tv' ? ROWS2.findIndex(([p, q]) => p === !!d.vals.p && q === !!d.vals.q) : -1;
  $('#ifG').innerHTML = `<div class="two">${cols.map(c => `<div><div class="lbl" style="text-align:center">${c} is true in the shaded regions</div>${vennSVG({k:2, names:['p', 'q'], shade:i >= 4 ? lgMask(c) : ROWS2.slice(0, i).reduce((m, [p, q], j) => lgCol(c)[j] ? m | 1 << ((p ? 1 : 0) | (q ? 2 : 0)) : m, 0)})}</div>`).join('')}</div>`;
  $('#ifR').innerHTML = `<div class="atw"><table class="tt"><tr><th>p</th><th>q</th>${cols.map(c => `<th>${c}</th>`).join('')}</tr>${ROWS2.map(([p, q], j) => `<tr class="${j === rowHit && i >= 4 ? 'hot' : j >= i ? 'dim' : ''}"><td class="${TF(p)}">${TF(p)}</td><td class="${TF(q)}">${TF(q)}</td>${cols.map(c => { const v = lgCol(c)[j]; return `<td class="${j < i ? TF(v) : ''}">${j < i ? TF(v) : '?'}</td>`; }).join('')}</tr>`).join('')}</table></div>
   <p class="verdict">${i < 4 ? 'p → q is false in one row only: p true, q false (a promise broken).' : d.kind === 'tv' ? `With p = ${TF(d.vals.p)}, q = ${TF(d.vals.q)}: ${d.e} is <b>${lgEval(lgParse(d.e), d.vals) ? 'true' : 'false'}</b>.` : lgSame(d.a, d.b) ? '✓ The two columns match in every row: <b>equivalent</b>.' : '✗ The columns differ in at least one row: <b>not equivalent</b>.'}</p>`;
}
const IF_ITEMS = () => [
  eqvItem('Contrapositive ≡ original', 'Core', {a:'p→q', b:'¬q→¬p'}, 'Show that “if p then q” is equivalent to its contrapositive “if not q then not p”.', ['The contrapositive swaps p and q and negates both.']),
  eqvItem('Converse is not the same', 'Core', {a:'p→q', b:'q→p'}, 'Is “if p then q” equivalent to its converse “if q then p”?', ['Example: “If it is a UPI payment, it is digital” is true; the converse “if digital then UPI” is false (cards are digital too).']),
  eqvItem('Inverse is not the same', 'Core', {a:'p→q', b:'¬p→¬q'}, 'Is “if p then q” equivalent to its inverse “if not p then not q”?', ['The inverse negates both parts without swapping them.']),
  eqvItem('Converse ≡ inverse', 'Core', {a:'q→p', b:'¬p→¬q'}, 'Show that the converse q → p and the inverse ¬p → ¬q are equivalent.', ['The inverse is the contrapositive of the converse.']),
  eqvItem('p → q as an “or”', 'Core', {a:'p→q', b:'¬p∨q'}, 'Show that p → q is equivalent to ¬p ∨ q.', ['“If p then q” fails only when p is true and q false; ¬p ∨ q fails only there too.']),
  eqvItem('Negating an if–then', 'Exam', {a:'¬(p→q)', b:'p∧¬q'}, 'Show that the negation of “if p then q” is “p and not q”.', ['To break a promise “if p then q”, p must happen and q must not.']),
  eqvItem('If and only if', 'Core', {a:'p↔q', b:'(p→q)∧(q→p)'}, 'Show that p ↔ q (“p if and only if q”) is equivalent to (p → q) ∧ (q → p).', ['“If and only if” is a two-way if–then.']),
  eqvItem('De Morgan for statements', 'Core', {a:'¬(p∧q)', b:'¬p∨¬q'}, 'Show that ¬(p ∧ q) ≡ ¬p ∨ ¬q.', ['The same law as (A ∩ B)′ = A′ ∪ B′.']),
  tvItem('Free delivery promise broken?', 'Commerce', {e:'p→q', vals:{p:true, q:false}}, 'Policy: “If an order is ₹500 or more, delivery is free.” An order of ₹620 was charged for delivery. Is the policy statement true for this order?',
    ['p = “order ≥ ₹500” is true; q = “delivery free” is false.', 'p → q is false exactly when p is true and q is false.'], 'This is the only kind of order that proves the policy was broken. A ₹300 order with free delivery does <b>not</b> break it.'),
  tvItem('Small order, free delivery', 'Commerce', {e:'p→q', vals:{p:false, q:true}}, 'Same policy. A ₹300 order got free delivery (a goodwill gesture). Is the policy statement true for this order?',
    ['p = false (the order is below ₹500), q = true.', 'An if–then with a false “if” part is true: the policy promised nothing about small orders.'], 'Giving more than promised never breaks an if–then promise. Customer-service teams use this freedom all the time.'),
  eqvItem('Credit rule and its contrapositive', 'Commerce', {a:'p→q', b:'¬q→¬p'}, 'Bank rule: “If the credit score is below 650, the loan is rejected.” Is it the same as “If a loan is not rejected, the score is not below 650”?',
    ['p = score below 650, q = loan rejected. The second sentence is ¬q → ¬p, the contrapositive.'], 'Auditors use the contrapositive: they take the <b>approved</b> loans (¬q) and check that none has a score below 650. Checking rejected loans proves nothing.'),
  tvItem('Value of p ∧ (q ∨ ¬p)', 'Exam', {e:'p∧(q∨¬p)', vals:{p:true, q:false}}, 'p is true and q is false. Find the truth value of p ∧ (q ∨ ¬p).', ['¬p = F, so q ∨ ¬p = F ∨ F = F.', 'p ∧ F = F.'])];
RF.ifthen = () => `
<section class="panel">${secHead('ifthen', '“If p then q” is a promise. It is broken only when p happens and q does not. Its contrapositive says the same thing; its converse does not.')}
 ${bigIdea('p → q is false only in the row p = T, q = F. In sets: if every element of P is in Q (P ⊆ Q), then “x ∈ P → x ∈ Q”. <b>Contrapositive</b> ¬q → ¬p ≡ p → q. <b>Converse</b> q → p and <b>inverse</b> ¬p → ¬q are equivalent to each other, but not to p → q. Negation: ¬(p → q) ≡ p ∧ ¬q.')}
 ${player('if', 'fill the truth table')}
 <div id="ifG"></div><div id="ifR" style="margin-top:8px"></div>
 ${xbox('if', {items:IF_ITEMS, gen:() => drillNext('ifthen'), load:it => playLoop('if', 5, t => ifScene(it, t), 1)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Testing a policy', 'To test “if order ≥ ₹500 then free delivery”, pull the orders of ₹500 or more and look for delivery charges (p ∧ ¬q). No other order can break the policy.')}
 ${bizCard('Converse errors cost money', '“If a customer is a defaulter, they missed a payment” does not mean “if they missed a payment, they are a defaulter”. Treating the converse as true would block good customers who paid one day late.')}
 ${bizCard('Contracts and conditions', '“If the goods are damaged, the buyer may return them” says nothing about undamaged goods (the inverse is not promised). Lawyers read clauses as p → q, nothing more.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'The contrapositive of “If it rains, the match is cancelled” is', opts:['If the match is not cancelled, it did not rain', 'If the match is cancelled, it rained', 'If it does not rain, the match is not cancelled', 'It rains and the match is not cancelled'], a:0, why:'Swap and negate both: ¬q → ¬p.'})}
 ${tryM({q:'p → q is false when', opts:['p is true and q is false', 'p is false and q is true', 'both are false', 'both are true'], a:0, why:'The only broken-promise row.'})}
 ${tryM({q:'Which is equivalent to p → q?', opts:['¬p ∨ q', 'p ∨ ¬q', 'q → p', '¬p → ¬q'], a:0, why:'False only when p = T and q = F, like p → q.'})}
 ${drillBox('ifthen')}
 ${traps(['Taking the converse as proof (affirming the consequent).', 'Thinking a false “if” part makes the statement false: it makes it true.', 'The negation of “if p then q” is “p and not q”, not “if p then not q”.'])}</section>`;

/* =========================================================================================
   11 · ALL, SOME, NO
   ========================================================================================= */
const Q2V = {must:'must be true', can:'may be true (not certain)', cannot:'must be false'};
function q2Ans(d){ const W = okWorlds(2, [d.a]), hits = W.filter(w => stTrue(d.b, w, 2)).length; return hits === W.length ? 'must' : hits ? 'can' : 'cannot'; }
const NEGF = st => ['all', 'no', 'some', 'somenot'].find(f => worlds(2).every(w => stTrue([f, st[1], st[2]], w, 2) === !stTrue(st, w, 2)));
function q2Item(t, tag, d, q, pre, biz){
  d = Object.assign({kind:d.st ? 'neg' : 'q2'}, d); const T = d.T;
  if (d.kind === 'neg'){ const f = NEGF(d.st), res = f; return I(t, tag, d, res, q, [...pre, `“${stTxt(d.st, T)}” is false exactly in the pictures where the other statement is true.`, `Answer: the negation is <b>${stTxt([f, d.st[1], d.st[2]], T)}</b>`], biz); }
  const res = q2Ans(d), W = okWorlds(2, [d.a]);
  return I(t, tag, d, res, q, [...pre, `Pictures allowed by “${stTxt(d.a, T)}”: ${W.length}. In ${W.filter(w => stTrue(d.b, w, 2)).length} of them “${stTxt(d.b, T)}” is true.`, `Answer: it <b>${Q2V[res]}</b>`], biz);
}
function quantScene(it, t){
  const d = it.d, T = d.T, st = d.kind === 'neg' ? d.st : d.a, W = d.kind === 'neg' ? worlds(2) : okWorlds(2, [d.a]), n = W.length, i = Math.min(n - 1, Math.floor(t * n)), w = W[i];
  const b = d.kind === 'neg' ? [NEGF(d.st), d.st[1], d.st[2]] : d.b, vA = stTrue(st, w, 2), vB = stTrue(b, w, 2);
  $('#qnG').innerHTML = pic2(w, T);
  $('#qnR').innerHTML = `<div class="lbl">Picture ${i + 1} of ${n}${d.kind === 'neg' ? ' (every possible picture)' : ` allowed by “${stTxt(d.a, T)}”`}</div>
   <table class="tt" style="margin:8px 0"><tr><th style="text-align:left">statement</th><th>here</th></tr><tr><td style="font-family:var(--f-body);text-align:left">${stTxt(st, T)}</td><td class="${TF(vA)}">${TF(vA)}</td></tr><tr><td style="font-family:var(--f-body);text-align:left">${stTxt(b, T)}</td><td class="${TF(vB)}">${TF(vB)}</td></tr></table>
   <p class="verdict">${t < 0.999 ? 'The pictures change one by one…' : d.kind === 'neg' ? 'In every picture exactly one of the two is true: they are <b>negations</b> of each other.' : `Over all ${n} pictures: “${stTxt(d.b, T)}” <b>${Q2V[q2Ans(d)]}</b>.`}</p>`;
}
const SP = [['students', 'student'], ['players', 'player']], INV = [['invoices', 'invoice'], ['paid bills', 'paid bill']], CU = [['customers', 'customer'], ['defaulters', 'defaulter']];
const QN_ITEMS = () => [
  q2Item('All S are P ⇒ Some S are P?', 'Core', {T:SP, a:['all', 0, 1], b:['some', 0, 1]}, 'If “All students are players” is true, what about “Some students are players”?', ['(Every set here is taken to be non-empty, as in the book.)']),
  q2Item('All S are P ⇒ Some P are S?', 'Book', {T:SP, a:['all', 0, 1], b:['some', 1, 0]}, 'If “All students are players” is true, what about “Some players are students”?', ['Conversion of “All”: it gives “Some P are S”, not “All P are S”.']),
  q2Item('All S are P ⇒ All P are S?', 'Book', {T:SP, a:['all', 0, 1], b:['all', 1, 0]}, 'If “All students are players” is true, what about “All players are students”?', ['The students circle can sit inside a bigger players circle.']),
  q2Item('All S are P ⇒ No S is P?', 'Core', {T:SP, a:['all', 0, 1], b:['no', 0, 1]}, 'If “All students are players” is true, what about “No student is a player”?', []),
  q2Item('Some S are P ⇒ Some S are not P?', 'Core', {T:SP, a:['some', 0, 1], b:['somenot', 0, 1]}, 'If “Some students are players” is true, what about “Some students are not players”?', ['“Some” means “at least one”, possibly all.']),
  q2Item('Some S are P ⇒ All S are P?', 'Core', {T:SP, a:['some', 0, 1], b:['all', 0, 1]}, 'If “Some students are players” is true, what about “All students are players”?', []),
  q2Item('No S is P ⇒ No P is S?', 'Book', {T:SP, a:['no', 0, 1], b:['no', 1, 0]}, 'If “No student is a player” is true, what about “No player is a student”?', ['“No” converts both ways: the two circles are apart.']),
  q2Item('No S is P ⇒ Some S are not P?', 'Core', {T:SP, a:['no', 0, 1], b:['somenot', 0, 1]}, 'If “No student is a player” is true, what about “Some students are not players”?', ['There is at least one student, and none of them is a player.']),
  q2Item('Some S are not P ⇒ All S are P?', 'Exam', {T:SP, a:['somenot', 0, 1], b:['all', 0, 1]}, 'If “Some students are not players” is true, what about “All students are players”?', ['These two are negations of each other.']),
  q2Item('All invoices paid ⇒ some unpaid?', 'Commerce', {T:INV, a:['all', 0, 1], b:['somenot', 0, 1]}, 'The accountant says “All invoices are paid bills.” What about “Some invoices are not paid bills”?', [], 'A single unpaid invoice proves the accountant’s statement false: to disprove “all”, one counter-example is enough.'),
  q2Item('Some customers are defaulters ⇒ some defaulters are customers?', 'Commerce', {T:CU, a:['some', 0, 1], b:['some', 1, 0]}, '“Some customers are defaulters.” What about “Some defaulters are customers”?', ['“Some” converts: the overlap is shared by both circles.'], 'A collections report that says “some of our customers default” also tells you “some defaulters on the bureau list are our customers”: the same overlap, read from the other side.'),
  q2Item('Negation of “All invoices are paid”', 'Commerce', {T:INV, st:['all', 0, 1]}, 'Write the negation of “All invoices are paid bills.”', ['The negation is not “No invoice is paid”: one unpaid invoice is enough to break “all”.'], 'An audit finding is usually a negation: “Some invoices are not paid”, “Some vouchers are not signed”. It needs only one example.'),
  q2Item('Negation of “No customer is a defaulter”', 'Core', {T:CU, st:['no', 0, 1]}, 'Write the negation of “No customer is a defaulter.”', []),
  q2Item('Negation of “Some students are players”', 'Exam', {T:SP, st:['some', 0, 1]}, 'Write the negation of “Some students are players.”', [])];
RF.quant = () => `
<section class="panel">${secHead('quant', 'All, some and no describe how two circles can sit. Watch every picture a statement allows, and see what is certain.')}
 ${bigIdea('<b>All S are P</b>: S inside P (or equal). <b>No S is P</b>: the circles apart. <b>Some S are P</b>: at least one in the overlap (possibly all). <b>Some S are not P</b>: at least one S outside P. A conclusion <b>follows</b> only if it is true in <b>every</b> picture; “can be” needs just one picture. Negations: All ↔ Some … not; No ↔ Some.')}
 ${player('qn', 'every picture the statement allows')}
 <div class="two"><div id="qnG"></div><div id="qnR"></div></div>
 ${xbox('qn', {items:QN_ITEMS, gen:() => drillNext('quant'), load:it => playLoop('qn', 6, t => quantScene(it, t), 1)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('One counter-example', '“All our branches meet the target” is disproved by one branch that does not. “Some branches meet it” needs just one that does. Reports should use the right quantifier.')}
 ${bizCard('Some ≠ most', '“Some customers complained” can mean 1 or 999. Marketing copy that says “some” promises almost nothing; an analyst asks for the count.')}
 ${bizCard('Writing the negation of a claim', 'Claim: “No product is defective.” The QC team only needs to find a defective product to reject the claim: “Some products are defective.”')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'The negation of “All bags are checked” is', opts:['Some bags are not checked', 'No bag is checked', 'All bags are not checked', 'Some bags are checked'], a:0, why:'One unchecked bag breaks “all”.'})}
 ${tryM({q:'“No A is B” is true. Then “Some A are B” is', opts:['false', 'true', 'uncertain', 'the same statement'], a:0, why:'They are negations of each other.'})}
 ${tryM({q:'“All A are B” is true. “All B are A” is', opts:['uncertain', 'true', 'false', 'meaningless'], a:0, why:'A may be a smaller circle inside B, or equal to it.'})}
 ${drillBox('quant')}
 ${traps(['Converting “All S are P” into “All P are S”.', 'Reading “some” as “some but not all”.', 'Negating “all” as “no”.'])}</section>`;

/* =========================================================================================
   12 · SYLLOGISMS WITH VENN DIAGRAMS
   T = [plural, singular, short label]; prem/c = [form, i, j, 'can'?]; worlds = which of the 7 regions have members
   ========================================================================================= */
const SYLO = '(a) only I follows (b) only II follows (c) either I or II follows (d) neither follows (e) both follow';
const SYLL = {A:'a', B:'b', C:'c', D:'d', E:'e'};
function sylWorlds(d){ const W = okWorlds(3, d.prem), pickW = [];
  const add = w => { if (w != null && !pickW.includes(w)) pickW.push(w); };
  const bits = w => w.toString(2).split('1').length - 1;
  add([...W].sort((a, b) => bits(a) - bits(b))[0]);
  [d.c1, d.c2].forEach(c => add(c[3] === 'can' ? W.find(w => stTrue(c, w, 3)) : W.find(w => !stTrue(c, w, 3))));
  add(W.find(w => !stTrue(d.c1, w, 3) && !stTrue(d.c2, w, 3)));
  add([...W].sort((a, b) => bits(b) - bits(a))[0]);
  return {W, show:pickW.slice(0, 5)}; }
function sylItem(t, tag, T, prem, c1, c2, pre, biz, txt){
  const d = {kind:'syl', T, prem, c1, c2}, res = sylCode(3, prem, c1, c2), S = txt || [...prem.map(p => stTxt(p, T)), stTxt(c1, T), stTxt(c2, T)];
  const W = okWorlds(3, prem), f = c => c[3] === 'can' ? W.some(w => stTrue(c, w, 3)) : W.every(w => stTrue(c, w, 3));
  const q = `Statements: ${S[0]} ${S[1]}<br>Conclusions: I. ${S[2]} II. ${S[3]}<br><span class="note">${SYLO}</span>`;
  const steps = [...pre, `Draw the three circles and keep every picture in which both statements are true (${W.length} pictures).`,
    `I: ${f(c1) ? (c1[3] === 'can' ? 'possible in at least one picture ⇒ follows' : 'true in every picture ⇒ follows') : (c1[3] === 'can' ? 'impossible in every picture ⇒ does not follow' : 'false in at least one picture ⇒ does not follow')}.`,
    `II: ${f(c2) ? (c2[3] === 'can' ? 'possible in at least one picture ⇒ follows' : 'true in every picture ⇒ follows') : (c2[3] === 'can' ? 'impossible in every picture ⇒ does not follow' : 'false in at least one picture ⇒ does not follow')}.`,
    ...(res === 'C' ? ['Neither is certain, but in every picture one of the two is true (a complementary pair): so “either I or II”.'] : []),
    `Answer: <b>(${SYLL[res]}) ${SYLTXT[res]}</b>`];
  return Object.assign(I(t, tag, d, res, q, steps, biz), {txt:S});
}
function sylScene(it, t){
  const d = it.d, T = d.T, {W, show} = sylWorlds(d), n = show.length, i = Math.min(n - 1, Math.floor(t * n)), w = show[i], end = t >= 0.999;
  const never = [1, 2, 3, 4, 5, 6, 7].filter(r => W.every(x => !(x >> (r - 1) & 1))).reduce((m, r) => m | 1 << r, 0);
  $('#syG').innerHTML = vennSVG({k:3, names:T.map(x => x[2] || x[0]), emp:end ? never : wEmp(w, 3), dots:end ? 0 : wDots(w), aria:'syllogism picture'});
  const v1 = stTrue(d.c1, w, 3), v2 = stTrue(d.c2, w, 3), code = sylCode(3, d.prem, d.c1, d.c2), S = it.txt || [stTxt(d.c1, T), stTxt(d.c2, T)];
  $('#syR').innerHTML = `<div class="lbl">${end ? 'Grey = empty in every allowed picture' : `Picture ${i + 1} of ${n} (out of ${W.length} allowed): × = has members, grey = empty`}</div>
   <table class="tt" style="margin:8px 0;width:100%;table-layout:fixed"><tr><th style="text-align:left">conclusion</th><th style="width:104px">${end ? 'verdict' : 'here'}</th></tr>
   ${[[d.c1, v1, S.length > 2 ? S[2] : S[0]], [d.c2, v2, S.length > 2 ? S[3] : S[1]]].map(([c, v, s], j) => `<tr><td style="font-family:var(--f-body);text-align:left;white-space:normal;overflow-wrap:anywhere">${j ? 'II' : 'I'}. ${s}</td><td class="${end ? '' : TF(v)}">${end ? (follows(W, c, 3) ? '✓ follows' : '✗') : TF(v)}</td></tr>`).join('')}</table>
   <p class="verdict">${end ? `Answer: <b>(${SYLL[code]}) ${SYLTXT[code]}</b>` : d.c1[3] === 'can' || d.c2[3] === 'can' ? '“Can be” needs one picture where it happens; a plain conclusion must hold in every picture.' : 'A conclusion follows only if it is T in every picture.'}</p>`;
}
const SY_ITEMS = () => [
  sylItem('Goats, vegetarians, blessed', 'Book', [['goats', 'goat'], ['vegetarians', 'vegetarian', 'Veg'], ['blessed', 'blessed', 'Blessed']], [['some', 0, 1], ['all', 1, 2]], ['some', 0, 2], ['some', 2, 1], ['Some + All ⇒ Some: the goats that are vegetarians sit inside “blessed”.'], null,
    ['Some goats are vegetarians.', 'All vegetarians are blessed.', 'Some goats are blessed.', 'At least some blessed are vegetarians.']),
  sylItem('Pictures, beds, trees', 'Book', [['pictures', 'picture'], ['beds', 'bed'], ['trees', 'tree']], [['some', 0, 1], ['all', 1, 2]], ['some', 0, 2], ['some', 2, 1], ['Same pattern as the goats: Some + All ⇒ Some, and “All beds are trees” converts to “Some trees are beds”.'], null,
    ['Some pictures are beds.', 'All beds are trees.', 'Some pictures are trees.', 'At least some trees are beds.']),
  sylItem('Actors, singers, dancers', 'Book', [['actors', 'actor'], ['singers', 'singer'], ['dancers', 'dancer']], [['some', 0, 1], ['all', 1, 2]], ['some', 0, 2], ['no', 1, 0], ['II contradicts the first statement (some singers are actors).']),
  sylItem('Harmoniums, instruments, flutes', 'Book', [['harmoniums', 'harmonium', 'Harmon.'], ['instruments', 'instrument', 'Instr.'], ['flutes', 'flute']], [['all', 0, 1], ['all', 1, 2]], ['all', 2, 1], ['all', 0, 2], ['All + All ⇒ All harmoniums are flutes. “All B are A” never follows from “All A are B”.']),
  sylItem('Birds, mammals, animals', 'Book', [['birds', 'bird'], ['mammals', 'mammal'], ['animals', 'animal']], [['no', 0, 1], ['all', 1, 2]], ['no', 0, 2], ['no', 1, 0], ['Ignore what you know about real birds: use only the statements. Birds are kept out of “mammals” only.']),
  sylItem('Doctors, humans, teachers (can be)', 'Book', [['doctors', 'doctor'], ['humans', 'human'], ['teachers', 'teacher']], [['all', 0, 1], ['some', 1, 2]], ['some', 0, 2, 'can'], ['some', 2, 0], ['All + Some gives nothing definite, but a possibility (“can be”) needs only one picture.'], null,
    ['All doctors are humans.', 'Some humans are teachers.', 'Some doctors can be teachers.', 'Some teachers are doctors.']),
  sylItem('Pencils, sticks, boxes', 'Book', [['pencils', 'pencil'], ['sticks', 'stick'], ['boxes', 'box']], [['all', 0, 1], ['some', 1, 2]], ['some', 2, 0], ['all', 0, 2], ['The boxes may overlap only the part of “sticks” that has no pencils.']),
  sylItem('Fruits, sweets, tasty things', 'Book', [['fruits', 'fruit'], ['sweets', 'sweet'], ['tasty things', 'tasty thing', 'Tasty']], [['some', 0, 1], ['all', 1, 2]], ['some', 0, 2], ['all', 0, 2], ['The fruits that are sweets are tasty; nothing is known about the other fruits.'], null,
    ['Some fruits are sweets.', 'All sweets are tasty.', 'Some fruits are tasty.', 'All fruits are tasty.']),
  sylItem('Books, papers, files', 'Book', [['books', 'book'], ['papers', 'paper'], ['files', 'file']], [['all', 0, 1], ['some', 1, 2]], ['some', 2, 0], ['some', 1, 0], ['“All books are papers” converts to “Some papers are books”.']),
  sylItem('Pens, markers, erasers (book key slip)', 'Book', [['pens', 'pen'], ['markers', 'marker'], ['erasers', 'eraser']], [['no', 0, 1], ['some', 1, 2]], ['some', 2, 0], ['no', 0, 2], ['Neither I nor II is certain: the erasers outside “markers” may or may not be pens. (The book key prints (d).)']),
  sylItem('Premium customers and app users', 'Commerce', [['premium customers', 'premium customer', 'Premium'], ['free-delivery users', 'free-delivery user', 'FreeDel'], ['app users', 'app user', 'App']], [['all', 0, 1], ['some', 1, 2]], ['some', 0, 2], ['some', 2, 1], ['All + Some: the app users may be only the non-premium free-delivery users.'],
    'A marketer who concludes “some premium customers use the app” from these two facts is guessing. Before sending an app-only offer to premium customers, check the data.'),
  sylItem('Defaulters, loan holders, new customers', 'Commerce', [['defaulters', 'defaulter'], ['loan holders', 'loan holder', 'Loans'], ['new customers', 'new customer', 'New']], [['all', 0, 1], ['no', 1, 2]], ['no', 0, 2], ['some', 1, 0], ['All + No ⇒ No: every defaulter is inside “loan holders”, which is apart from “new customers”.'],
    'A credit team can safely say “no new customer is a defaulter” from these two facts, and use it to fast-track new-customer applications.'),
  sylItem('Invoices, overdue bills, disputed bills', 'Commerce', [['invoices', 'invoice'], ['overdue bills', 'overdue bill', 'Overdue'], ['disputed bills', 'disputed bill', 'Disputed']], [['some', 0, 1], ['no', 1, 2]], ['somenot', 0, 2], ['some', 0, 2], ['Some + No ⇒ Some … not: the invoices that are overdue are outside “disputed”.'],
    'The collections team may phone those overdue invoices without worrying about a dispute; whether other invoices are disputed is not known.'),
  sylItem('Shares, investments, risky (either–or)', 'Exam', [['shares', 'share'], ['investments', 'investment', 'Invest.'], ['risky assets', 'risky asset', 'Risky']], [['all', 0, 1], ['some', 1, 2]], ['some', 0, 2], ['no', 0, 2], ['I and II have the same two terms; one says “some”, the other “no”: a complementary pair.']),
  sylItem('Banks, lenders, charities (can be)', 'Exam', [['banks', 'bank'], ['lenders', 'lender'], ['charities', 'charity']], [['all', 0, 1], ['no', 1, 2]], ['all', 0, 2, 'can'], ['no', 0, 2], ['All + No ⇒ No bank is a charity, so it is not even possible that all banks are charities.'], null,
    ['All banks are lenders.', 'No lender is a charity.', 'All banks can be charities.', 'No bank is a charity.'])];
RF.syll = () => `
<section class="panel">${secHead('syll', 'Take both statements as true (even if they sound odd), draw every picture they allow, and keep a conclusion only if no picture breaks it.')}
 ${bigIdea('A conclusion <b>follows</b> if it is true in every Venn picture allowed by the statements. Useful patterns: All + All ⇒ All; Some + All ⇒ Some; All + No ⇒ No; Some + No ⇒ Some … not; All + Some and Some + Some ⇒ nothing definite. “Can be / possibility” follows if one picture shows it. If neither of two opposite conclusions (Some / No about the same two terms) is certain, answer “either I or II”.')}
 ${player('sy', 'picture after picture')}
 <div class="two"><div id="syG"></div><div id="syR"></div></div>
 ${xbox('sy', {items:SY_ITEMS, gen:() => drillNext('syll'), load:it => playLoop('sy', 6, t => sylScene(it, t), 1)})}
</section>
<section class="panel"><h3>Commerce in action</h3><div class="bizgrid">
 ${bizCard('Data-driven, not assumed', '“All premium customers get free delivery; some free-delivery orders are late” does not show premium orders are late. A syllogism check stops a wrong complaint to the courier.')}
 ${bizCard('Policy chains', '“All defaulters are loan holders; no loan holder gets a new card” ⇒ “no defaulter gets a new card”: All + No ⇒ No. Compliance rules chain like this.')}
 ${bizCard('Board-room logic', 'A director says “some of our products are imported, and some imported goods face new duty, so some of our products face the duty”. Some + Some: it does not follow. Ask for the list.')}</div></section>
<section class="panel"><h3>Practise</h3>
 ${tryM({q:'All A are B. All B are C. Which follows?', opts:['All A are C', 'All C are A', 'No A is C', 'Some C are not A'], a:0, why:'All + All ⇒ All (A inside B inside C).'})}
 ${tryM({q:'Some A are B. Some B are C. Which follows?', opts:['Nothing definite about A and C', 'Some A are C', 'No A is C', 'All A are C'], a:0, why:'Some + Some gives no conclusion: the two overlaps can be in different parts of B.'})}
 ${tryM({q:'No A is B. All B are C. Which follows?', opts:['Some C are not A', 'No A is C', 'All C are B', 'Some A are C'], a:0, why:'The B part of C has no A, so some C (the B’s) are not A.'})}
 ${drillBox('syll')}
 ${traps(['Using real-world knowledge instead of the given statements.', 'Converting “All A are B” to “All B are A”.', 'Answering “neither” for a complementary pair (Some / No about the same two terms): it is “either I or II”.', 'Forgetting that “can be” needs only one possible picture.'])}</section>`;

/* =========================================================================================
   13 · WHERE IT IS USED
   ========================================================================================= */
const BRIDGE = [
  {g:'Applied Maths · Class 11', ch:'Ch 3', t:'Mathematical logic (syllogism)', notes:'site/read/maths/ch03-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Logical_Reasoning_Lab.html', uses:['quant', 'syll', 'words', 'ifthen'],
   ex:'“Some goats are vegetarians; all vegetarians are blessed.” In every allowed picture the goat–vegetarians sit inside “blessed”, so “some goats are blessed” <b>follows</b> (Some + All ⇒ Some).'},
  {g:'Applied Maths · Class 11', ch:'Ch 4', t:'Sets', notes:'site/read/maths/ch04-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Sets_Relations_Lab.html', uses:['lang', 'subsets', 'ops', 'laws', 'count2', 'count3'],
   ex:'60 readers: H 25, T 26, I 26, pairs 11, 8, 9, all three 3 ⇒ at least one paper = 25 + 26 + 26 − 11 − 8 − 9 + 3 = <b>52</b>, exactly one = <b>30</b>.'},
  {g:'Applied Maths · Class 11', ch:'Ch 5', t:'Relations', notes:'site/read/maths/ch05-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Sets_Relations_Lab.html', uses:['prod', 'rel'],
   ex:'n(A) = 3 ⇒ A × A has 9 pairs and there are 2⁹ = <b>512</b> relations on A. R = {(x, y) : x > y} on {1, …, 6} has <b>15</b> pairs.'},
  {g:'Applied Maths · Class 11', ch:'Ch 9', t:'Probability', notes:'site/read/maths/ch09-detail.html', lab:'CBSE-11/Applied-Maths/Labs/chapter-labs/Counting_Probability_Lab.html', uses:['words', 'ops', 'count2', 'subsets'],
   ex:'Events are sets of outcomes: “even or greater than 3” on a die = {2, 4, 5, 6}, so P = 4/6. P(A ∪ B) = P(A) + P(B) − P(A ∩ B) is the counting formula divided by n(S).'},
  {g:'Applied Maths · Class 12', ch:'Ch 6', t:'Probability distributions', notes:'site/read/maths12/ch06-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Probability_Distributions_Lab.html', uses:['words', 'laws', 'count2'],
   ex:'P(at least one success) = 1 − P(no success): “at least one” is the complement of “none”, (A ∪ B ∪ …)′ = A′ ∩ B′ ∩ … by De Morgan. For 3 tosses: 1 − (1/2)³ = <b>7/8</b>.'},
  {g:'Applied Maths · Class 12', ch:'Ch 10', t:'Linear programming', notes:'site/read/maths12/ch10-detail.html', lab:'CBSE-12/Applied-Maths/Labs/chapter-labs/Linear_Programming_Lab.html', uses:['ops', 'words'],
   ex:'The feasible region is the <b>intersection</b> of the half-planes of all the constraints: a point is feasible when constraint 1 <i>and</i> constraint 2 <i>and</i> … hold.'},
  {g:'Economics · Class 11', ch:'Eco Ch 3', t:'Organisation of data', notes:'site/read/eco11/ch03-detail.html', lab:null, uses:['ops', 'lang'],
   ex:'Classes such as 0–10, 10–20 (exclusive method) must be <b>disjoint</b> and together cover all the data: pairwise intersections ∅, union = U. Then every observation is counted exactly once.'},
  {g:'Foundation labs', ch:'F7', t:'Functions, domain & range', notes:null, lab:'CBSE-11/Applied-Maths/Labs/foundation-labs/Functions_Domain_Range_Lab.html', uses:['rel', 'prod'],
   ex:'A function is a relation in which every element of the domain has <b>exactly one</b> arrow. F7 also covers interval notation and set symbols for domains such as [0, ∞).'}];
RF.bridge = () => `
<section class="panel">${secHead('bridge', 'Where each idea turns up in your chapters, with a worked line from each one.')}
 ${bigIdea('Sets are the language of the whole syllabus: events in probability, the feasible region in linear programming, classes of data in Economics, domains of functions, and the Venn pictures of syllogisms.')}
 ${[...new Set(BRIDGE.map(b => b.g))].map(k => `<h3>${k}</h3><div class="bridge">${BRIDGE.filter(b => b.g === k).map(b => `<div><h3>${b.ch} · ${b.t}</h3><div class="ex">${b.ex}</div>
   <div class="uses"><span class="lbl">Tools:</span>${b.uses.map(u => `<button class="btn small" data-go="${u}">${FND.num[u]}. ${FND.title[u]}</button>`).join('')}</div>
   <div class="actions">${b.notes ? hubLink(b.notes, '📘 Notes') : ''}${b.lab ? hubLink(b.lab, b.notes ? '🧪 Chapter lab' : '🧪 Open the lab') : ''}</div></div>`).join('')}</div>`).join('')}
 <p class="note">The links open the Study Hub notes and labs. Inside the combined lab hub they open in the whole window.</p></section>`;

/* =========================================================================================
   14 · EXAM QUESTIONS — each is built by the same item builders, so d and res are re-checked by tests/testF05.py
   ========================================================================================= */
const TOPF = {lang:'Set language', subsets:'Subsets', ops:'Operations', laws:'Laws', count2:'Two-set counting', count3:'Three sets', prod:'A × B', rel:'Relations', words:'And/or/not', ifthen:'If–then', quant:'All/some/no', syll:'Syllogisms'};
const ARO4 = '(a) Both A and R are true, and R is the correct explanation of A. (b) Both are true, but R is not the correct explanation of A. (c) A is true, R is false. (d) A is false, R is true.';
const arL = (a, r, x) => a && r ? (x ? 'a' : 'b') : a ? 'c' : r ? 'd' : 'e';
const arItem = (t, A, R, a, r, x, steps, chk) => { const L = arL(a, r, x); return I(t, 'Exam', Object.assign({kind:'ar', a, r, x}, chk ? {chk} : {}), L, `Assertion (A): ${A}<br>Reason (R): ${R}<br><span class="note">${ARO4}</span>`, [...steps, `Answer: <b>(${L})</b>`]); };
const Q2W = {must:['must', 'must be true', 'true', 'definitely true', 'certain', 'certainly true', 'follows'], can:['can', 'may', 'may be true', 'may be true (not certain)', 'can be true', 'possible', 'uncertain', 'not certain', 'cannot say', "can't say", 'maybe'], cannot:['cannot', 'cannot be true', 'must be false', 'false', 'definitely false', 'impossible']};
const S = (given, find, steps, ans, ansText, more = {}) => () => Object.assign({given, find, steps, ans, ansText}, more);
function ansSpec(it, o = {}){
  let part = o.part; if (part == null && it.d.kind === 'cnt' && it.res.length === 1) part = 0;
  const r = part != null ? it.res[part] : it.res; let ans = NaN, check, ansText, ph;
  if (it.d.kind === 'ar' || o.letter){ const L = o.letter || r; check = chkLetter(L); ansText = `(${L})`; ph = 'a, b, c or d'; }
  else if (it.d.kind === 'syl'){ check = chkSyl(r); ansText = `(${SYLL[r]}) ${SYLTXT[r]}`; ph = 'a–e, or e.g. “only I”'; }
  else if (typeof r === 'number'){ ans = r; ansText = nI(r); ph = 'a number'; check = chkN(r); }
  else if (typeof r === 'boolean'){ check = chkYN(r); ansText = it.d.kind === 'tv' ? (r ? 'true' : 'false') : (r ? 'yes' : 'no'); ph = it.d.kind === 'tv' ? 'true or false' : 'yes or no'; }
  else if (typeof r === 'string'){ check = chkW(Q2W[r]); ansText = Q2V[r]; ph = 'must / can / cannot'; }
  else if (Array.isArray(r)){ const pairs = r.length && Array.isArray(r[0]); check = chkS(r.map(pairs ? pT : elT)); ansText = pairs ? fmtP(r) : fmtS(r); ph = pairs ? 'e.g. {(1, a), (2, b)}' : 'e.g. {1, 2, 3}'; }
  return Object.assign({ans, ansText:o.ansText || ansText, ph, part}, check ? {check} : {}, o.more || {});
}
function EX(id, topic, src, it, o = {}){
  const A = ansSpec(it, o);
  return {id, topic, src, d:it.d, res:it.res, part:A.part, q:it.q, tpl:S(o.given || [], o.find || 'the answer', it.steps, A.ans, A.ansText, A)};
}
const EXF = [
  EX('x1', 'lang', 'Exam style', rosItem('', '', {cand:range(10, 30), rule:'prime(x)', desc:'two-digit prime < 30'}, 'Write the set of two-digit prime numbers less than 30 in roster form.', ['Test 10 to 29; keep those with exactly two factors.'])),
  EX('x2', 'lang', 'Exam style', rosItem('', '', {w:'ASSASSINATION', ask:'n'}, 'How many elements does the set of letters of the word ASSASSINATION have?', ['A, S, S, A, S, S, I, N, A, T, I, O, N: write each letter once.'])),
  EX('x3', 'lang', 'Case study', rosItem('', '', {pairs:[['Arun', 52], ['Bina', 38], ['Chitra', 41], ['Dinesh', 40]], rule:'x > 40', desc:'turnover > ₹40 lakh'}, 'Annual turnover (₹ lakh): Arun 52, Bina 38, Chitra 41, Dinesh 40. A goods supplier must register for GST when turnover exceeds ₹40 lakh (in most states). Write the set of sellers who must register.', ['“Exceeds” means strictly more than 40: Dinesh at exactly 40 is out.'])),
  EX('x4', 'subsets', 'Exam style', powItem('', '', {S:[1, 2, 3, 4, 5, 6], ask:'all'}, 'A set has 6 elements. How many elements does its power set have?', [])),
  EX('x5', 'subsets', 'Exam style', powItem('', '', {S:['a', 'b', 'c', 'd'], ask:'pne'}, 'How many proper subsets of {a, b, c, d} are non-empty?', ['All subsets 2⁴ = 16; remove ∅ and the set itself.'])),
  EX('x6', 'subsets', 'Assertion–Reason', arItem('', 'If A = {1, 2, {3, 4}}, then {3, 4} ⊂ A.', 'If an element belongs to a set, the set containing just that element is a subset of the set.', false, true, false,
    ['{3, 4} is an <i>element</i> of A, but 3 ∉ A and 4 ∉ A, so {3, 4} ⊄ A: A is false.', 'R is true: x ∈ A ⇒ {x} ⊆ A (here {{3, 4}} ⊆ A).'], [['frozenset([3, 4]) <= {1, 2, frozenset([3, 4])}', false]])),
  EX('x7', 'ops', 'Exam style', opsItem('', '', {U:range(1, 10), S:{A:[2, 4, 6, 8, 10], B:[1, 2, 3, 4, 5]}, k:2, e:'A′∩B'}, 'U = {1, 2, …, 10}, A = {2, 4, 6, 8, 10}, B = {1, 2, 3, 4, 5}. Find A′ ∩ B.', [])),
  EX('x8', 'ops', 'Exam style', opsItem('', '', {U:range(1, 9), S:{A:[1, 2, 3, 4], B:[2, 4, 6, 8], C:[3, 4, 5, 6]}, k:3, e:'A∪(B∩C)'}, 'U = {1, …, 9}, A = {1, 2, 3, 4}, B = {2, 4, 6, 8}, C = {3, 4, 5, 6}. Find A ∪ (B ∩ C).', [])),
  EX('x9', 'ops', 'Case study', opsItem('', '', {U:['Ali', 'Bea', 'Cal', 'Dev', 'Eva', 'Fay', 'Gul', 'Hal'], S:{A:['Ali', 'Cal', 'Eva', 'Gul'], B:['Bea', 'Cal', 'Dev', 'Gul']}, k:2, e:'(A-B)∪(B-A)'}, 'A = customers who bought in January {Ali, Cal, Eva, Gul}, B = customers who bought in February {Bea, Cal, Dev, Gul}. Which customers bought in exactly one of the two months?', [])),
  EX('x10', 'ops', 'Assertion–Reason', arItem('', 'A = primes less than 10, B = odd numbers less than 10; then A − B = {2}.', 'A − B is the set of elements of A that are not in B.', true, true, true,
    ['A = {2, 3, 5, 7}, B = {1, 3, 5, 7, 9}: only 2 is in A and not in B, so A is true.', 'R is the definition of A − B, and it is exactly how A was found.'], [['sorted({2, 3, 5, 7} - {1, 3, 5, 7, 9})', [2]]])),
  EX('x11', 'laws', 'Exam style', lawItem('', '', {k:3, l:'A-(B∪C)', r:'(A-B)∩(A-C)'}, 'Is A − (B ∪ C) = (A − B) ∩ (A − C) for all sets A, B, C? (yes / no)', [])),
  EX('x12', 'laws', 'Exam style', lawItem('', '', {k:2, l:'(A∪B)′∪(A′∩B)', r:'A′'}, 'Is (A ∪ B)′ ∪ (A′ ∩ B) = A′ for all sets? (yes / no)', ['(A ∪ B)′ = A′ ∩ B′, so the LHS is A′ ∩ (B′ ∪ B).'])),
  EX('x13', 'laws', 'Assertion–Reason', arItem('', 'If A ∩ B = A ∪ B, then A = B.', 'For any two sets, A ∩ B ⊆ A ∪ B.', true, true, false,
    ['A ⊆ A ∪ B = A ∩ B ⊆ B, so A ⊆ B; in the same way B ⊆ A; so A = B. A is true.', 'R is true for all sets, whether or not A = B, so it does not explain A.'])),
  EX('x14', 'count2', 'Book CYP 4.4', cntItem('', '', 2, ['Coffee', 'Tea'], [['A∪B', 70, 'Everyone'], ['A', 37, 'n(C)'], ['B', 52, 'n(T)']], [['A∩B', 'Both']], '70 people: 37 like coffee, 52 like tea, and everyone likes at least one. How many like both?', null, {pre:['37 + 52 − 70 by the formula; the regions agree.']})),
  EX('x15', 'count2', 'Book CYP 4.4', cntItem('', '', 2, ['Cricket', 'Tennis'], [['A∪B', 65, 'Everyone'], ['A', 40, 'n(C)'], ['A∩B', 10, 'Both']], [['B-A', 'Tennis only']], '65 people each like cricket or tennis (or both): 40 like cricket and 10 like both. How many like tennis only?')),
  EX('x16', 'count2', 'Book MCQ', cntItem('', '', 2, ['Hindi', 'English'], [['A', 100, 'n(H)'], ['B', 50, 'n(E)'], ['A∩B', 25, 'Both']], [['A∪B', 'Group size']], '100 students know Hindi, 50 know English, 25 know both, and each knows at least one. How many students are in the group? (a) 50 (b) 75 (c) 175 (d) 125', null, {ansTxt:'<b>125</b>, option (d)'})),
  EX('x17', 'count2', 'Exam style', leastItem('', '', {U:600, a:420, b:350}, '600 shoppers were surveyed: 420 use brand A and 350 use brand B. What is the least number who use both?', ['A', 'B']), {part:0}),
  EX('x18', 'count2', 'Book CYP 4.4', cntItem('', '', 2, ['Apple', 'Orange'], [['U', 600], ['A', 150, 'Apple'], ['B', 225, 'Orange'], ['A∩B', 100, 'Both']], [['(A∪B)′', 'Neither']], '600 students: 150 take apple juice, 225 orange juice, 100 take both. How many take neither?')),
  EX('x19', 'count3', 'Book case study', cntItem('', '', 3, ['UPI', 'Wallet', 'Card'], [['A', 650], ['B', 520], ['C', 480], ['A∩B', 350], ['A∩C', 280], ['B∩C', 240], ['A∩B∩C', 150]], [['#2', 'Exactly two methods']], 'RBI survey: UPI 650, wallets 520, cards 480; UPI & wallet 350, UPI & card 280, wallet & card 240, all three 150. How many use exactly two methods?')),
  EX('x20', 'count3', 'Book case study', cntItem('', '', 3, ['AI', 'FinLit', 'EVS'], [['A', 280], ['B', 240], ['C', 200], ['A∩B', 110], ['A∩C', 90], ['B∩C', 70], ['A∩B∩C', 40]], [['(B∪C)-A', 'At least one, not AI']], 'NEP electives: AI 280, Financial Literacy 240, Environmental Science 200; AI & FL 110, AI & ES 90, FL & ES 70, all three 40. How many students take at least one course but not AI?')),
  EX('x21', 'count3', 'Case study', cntItem('', '', 3, ['Mobile', 'Net', 'Branch'], [['U', 400], ['A', 230], ['B', 170], ['C', 120], ['A∩B', 80], ['B∩C', 40], ['A∩C', 50], ['A∩B∩C', 20]], [['(A∪B∪C)′', 'Use none']], 'A bank surveyed 400 customers: 230 use mobile banking, 170 net banking, 120 visit a branch; mobile & net 80, net & branch 40, mobile & branch 50, all three 20. How many use none of the three?')),
  EX('x22', 'prod', 'Exam style', prodItem('', '', {kind:'pairs', given:[[1, 'a'], [2, 'b'], [3, 'a']], ask:'rest'}, 'A × B has 6 elements, and (1, a), (2, b), (3, a) are three of them. Find the other three.', ['A ⊇ {1, 2, 3} and B ⊇ {a, b}; 3 × 2 = 6 already, so A = {1, 2, 3} and B = {a, b}.'])),
  EX('x23', 'prod', 'Exam style', pyItem('', '', '[[x, y] for x in range(-20, 21) for y in range(-20, 21) if (x + y, x - y) == (8, 2)]', [[5, 3]], 'If (x + y, x − y) = (8, 2), find x and y.', ['x + y = 8 and x − y = 2.', 'Adding: 2x = 10, x = 5; then y = 3.', 'Answer: <b>x = 5, y = 3</b>'], null, {match:[['x + y', '8'], ['x − y', '2']]}), {ansText:'x = 5, y = 3', more:{check:chkNums([5, 3], true), ph:'x, y'}}),
  EX('x24', 'prod', 'Book Ex 8', prodItem('', '', {A:['a', 'b', 'c'], B:['a', 'b', 'c'], ask:'nrel'}, 'n(A) = 3. How many relations are there from A to itself?', [])),
  EX('x25', 'prod', 'Assertion–Reason', arItem('', 'If A = {1, 2} and B = {3, 4}, the number of relations from A to B is 16.', 'The number of relations from A to B is 2ⁿ, where n = n(A × B).', true, true, true,
    ['n(A × B) = 4, so there are 2⁴ = 16 relations: A is true.', 'R is the rule used, so it explains A.'], [['2 ** (2 * 2)', 16]])),
  EX('x26', 'prod', 'Assertion–Reason', arItem('', 'For finite non-empty sets A and B, n(A × B) = n(B × A).', 'For any two sets, A × B = B × A.', true, false, false,
    ['Both have n(A) · n(B) elements: A is true.', 'R is false: (1, a) ∈ A × B but (1, a) ∉ B × A in general.'])),
  EX('x27', 'rel', 'Exam style', relItem('', '', {A:[1, 2, 3, 4], B:range(1, 10), rule:'y === 2 * x + 1', ruleTxt:'y = 2x + 1', ask:'rng'}, 'A = {1, 2, 3, 4}, B = {1, 2, …, 10}; R = {(x, y) : y = 2x + 1}. Find the range of R.', [])),
  EX('x28', 'rel', 'Exam style', relItem('', '', {A:range(1, 8), B:range(1, 8), rule:'x + 2 * y === 8', ruleTxt:'x + 2y = 8', ask:'dom'}, 'R = {(x, y) : x + 2y = 8, x, y ∈ N}. Find the domain of R.', ['y = 1, 2, 3 give x = 6, 4, 2; y = 4 gives x = 0 ∉ N.'])),
  EX('x29', 'rel', 'Assertion–Reason', arItem('', 'R = {(1, 2), (2, 3)} on A = {1, 2, 3} has domain {1, 2} and range {1, 2, 3}.', 'The domain is the set of first entries and the range the set of second entries.', false, true, false,
    ['Domain = {1, 2} is right, but the range is {2, 3}, not {1, 2, 3}: A is false.', 'R is the definition, true.'], [['sorted({b for a, b in [(1, 2), (2, 3)]})', [2, 3]]])),
  EX('x30', 'rel', 'Case study', relItem('', '', {A:['Rice', 'Oil', 'Dal'], B:['Agro', 'Bharat', 'Cauvery', 'Deccan'], R:[['Rice', 'Agro'], ['Oil', 'Bharat'], ['Dal', 'Bharat']], ask:'unused'}, 'Purchase records: Rice–Agro, Oil–Bharat, Dal–Bharat. The approved vendors (co-domain) are {Agro, Bharat, Cauvery, Deccan}. Which approved vendors are not in the range?', [])),
  EX('x31', 'words', 'Exam style', wordItem('', '', {e:'p⊕q', sx:'(A − B) ∪ (B − A)', phrase:'exactly one', nm:['Tea', 'Coffee'], reg:[12, 23, 31, 34]}, 'A café survey: 34 people drink tea and coffee, 23 only tea, 31 only coffee, 12 neither. How many drink exactly one of the two?', [])),
  EX('x32', 'words', 'Exam style', wordItem('', '', {e:'¬(p∧q)', sx:'(A ∩ B)′', phrase:'not both', nm:['Shirt', 'Tie'], reg:[40, 25, 15, 20]}, 'Of 100 shoppers, 20 bought a shirt and a tie, 25 a shirt only, 15 a tie only, 40 neither. How many did not buy both?', [])),
  EX('x33', 'words', 'Exam style', I('', '', {kind:'py', py:"'a'"}, 'a', 'E = students who passed English, M = students who passed Maths. “Passed English but not Maths” is (a) E ∩ M′ (b) E ∪ M′ (c) E′ ∩ M (d) (E ∩ M)′', ['“But” = and; “not Maths” = M′.', 'Answer: <b>(a)</b> E ∩ M′']), {letter:'a'}),
  EX('x34', 'ifthen', 'Exam style', tvItem('', '', {e:'p→q', vals:{p:true, q:false}}, 'p: “the bill is above ₹2,000”, q: “a gift is given”. The policy is p → q. A bill of ₹2,400 got no gift. Is the policy statement true or false for this bill?', ['p = T, q = F: the only row where p → q is false.'])),
  EX('x35', 'ifthen', 'Exam style', I('', '', {kind:'py', py:"'b'"}, 'b', 'The contrapositive of “If a firm makes a profit, it pays tax” is (a) If a firm pays tax, it makes a profit (b) If a firm does not pay tax, it does not make a profit (c) If a firm does not make a profit, it does not pay tax (d) A firm makes a profit and does not pay tax', ['Contrapositive of p → q is ¬q → ¬p: swap and negate both.', '(a) is the converse, (c) the inverse, (d) the negation.', 'Answer: <b>(b)</b>']), {letter:'b'}),
  EX('x36', 'ifthen', 'Exam style', eqvItem('', '', {a:'p→q', b:'q→p'}, 'Is “if p then q” equivalent to its converse “if q then p”? (yes / no)', [])),
  EX('x37', 'quant', 'Exam style', q2Item('', '', {T:[['cashiers', 'cashier'], ['employees', 'employee']], a:['all', 0, 1], b:['some', 1, 0]}, '“All cashiers are employees” is true. What about “Some employees are cashiers”: must it be true, can it be true, or can it not be true?', [])),
  EX('x38', 'quant', 'Exam style', q2Item('', '', {T:[['vouchers', 'voucher'], ['signed papers', 'signed paper']], a:['no', 0, 1], b:['some', 0, 1]}, '“No voucher is a signed paper” is true. What about “Some vouchers are signed papers”: must, can, or cannot?', [])),
  EX('x39', 'quant', 'Exam style', I('', '', {kind:'neg', T:[['branches', 'branch'], ['profitable units', 'profitable unit']], st:['all', 0, 1]}, 'somenot', 'The negation of “All branches are profitable units” is (a) No branch is a profitable unit (b) Some branches are not profitable units (c) All branches are loss-making (d) Some branches are profitable units', ['One branch that is not profitable is enough to make “all” false.', 'Answer: <b>(b)</b>']), {letter:'b'}),
  EX('x40', 'syll', 'Exam style', sylItem('', '', [['managers', 'manager'], ['graduates', 'graduate'], ['readers', 'reader']], [['all', 0, 1], ['all', 1, 2]], ['all', 0, 2], ['some', 2, 0], [])),
  EX('x41', 'syll', 'Exam style', sylItem('', '', [['traders', 'trader'], ['taxpayers', 'taxpayer'], ['exporters', 'exporter']], [['some', 0, 1], ['some', 1, 2]], ['some', 0, 2], ['no', 0, 2], [])),
  EX('x42', 'syll', 'Exam style', sylItem('', '', [['coins', 'coin'], ['tokens', 'token'], ['gifts', 'gift']], [['some', 0, 1], ['some', 1, 2]], ['some', 2, 1], ['all', 0, 2], [])),
  EX('x43', 'syll', 'Exam style', sylItem('', '', [['laptops', 'laptop'], ['computers', 'computer'], ['toys', 'toy']], [['all', 0, 1], ['no', 2, 1]], ['no', 0, 2], ['some', 2, 0, 'can'], [], null,
    ['All laptops are computers.', 'No toy is a computer.', 'No laptop is a toy.', 'Some toys can be laptops.']))];
LAB.examples = EXF;
let EXFIL = 'all';
RF.ex = () => `
<section class="panel">${secHead('ex', `${EXF.length} exam-style questions: short answer, assertion–reason, case study and syllogism. Write your answer first, then reveal one step at a time.`)}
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
   15 · QUIZ · 16 · FORMULA SHEET
   ========================================================================================= */
RF.quiz = () => `<section class="panel">${secHead('quiz', 'Ten random questions from a bank of ' + QZ.bank.length + '. Each answer comes with its reason, and your best score is saved.')}<div id="quiz"></div></section>`;
AF.quiz = () => quizStart();
RF.sheet = () => `
<section class="panel">${secHead('sheet', 'Everything from this lab on one page. Read it the night before a test.')}
 ${table(['Idea', 'Rule', 'Example'], [
  ['Set, n(A)', 'well-defined collection; roster {…} or set-builder {x : rule}; n(A) = number of distinct elements', 'letters of STATISTICS = {S, T, A, I, C}, n = 5'],
  ['∈ and ⊆', 'x ∈ A: x is an element · B ⊆ A: every element of B is in A · ∅ ⊆ A, A ⊆ A', '{3, 4} ∈ {1, {3, 4}} but {3, 4} ⊄ it'],
  ['Power set', 'n(P(A)) = 2ⁿ · proper subsets 2ⁿ − 1 · non-empty proper 2ⁿ − 2 · containing a given element 2ⁿ⁻¹', 'P(∅) = {∅} has 1 element'],
  ['Operations', 'A ∪ B (or) · A ∩ B (and) · A − B = A ∩ B′ (but not) · A′ = U − A (not) · disjoint: A ∩ B = ∅', 'U = {1…8}, A = {1, 2, 3, 4}, B = {3, 4, 6}: A − B = {1, 2}'],
  ['Laws', 'De Morgan (A ∪ B)′ = A′ ∩ B′, (A ∩ B)′ = A′ ∪ B′ · A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C) · A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C)', 'equal ⇔ same Venn regions'],
  ['Two sets', 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B) · only A = n(A) − n(A ∩ B) · neither = n(U) − n(A ∪ B) · least overlap n(A) + n(B) − n(U)', '20 = 12 + 15 − 7'],
  ['Three sets', 'n(A ∪ B ∪ C) = ΣA − Σ(pairs) + n(A ∩ B ∩ C) · exactly two = Σ(pairs) − 3·(all three) · fill centre → pairs → singles → outside', 'papers: 25 + 26 + 26 − 28 + 3 = 52'],
  ['A × B', '(a, b) = (c, d) ⇔ a = c and b = d · n(A × B) = pq · A × B ≠ B × A · relations from A to B: 2<sup>pq</sup>', 'n(A) = 3: 2⁹ = 512 relations on A'],
  ['Relation', 'R ⊆ A × B · domain = first entries used · range = second entries used ⊆ co-domain B', 'x > y on {1…6}: 15 pairs'],
  ['And / or / not', '∧ ↔ ∩ · ∨ ↔ ∪ (inclusive) · ¬ ↔ ′ · neither…nor = (A ∪ B)′ · exactly one = (A − B) ∪ (B − A)', '¬(p ∧ q) ≡ ¬p ∨ ¬q'],
  ['If–then', 'p → q false only for p = T, q = F · contrapositive ¬q → ¬p ≡ p → q · converse q → p ≡ inverse ¬p → ¬q · ¬(p → q) ≡ p ∧ ¬q', 'p → q ≡ ¬p ∨ q'],
  ['All / some / no', 'negations: All ↔ Some…not, No ↔ Some · conversions: Some A are B ⇒ Some B are A; No A is B ⇒ No B is A; All A are B ⇒ Some B are A', ''],
  ['Syllogism', 'All + All ⇒ All · Some + All ⇒ Some · All + No ⇒ No · Some + No ⇒ Some…not · All + Some, Some + Some ⇒ nothing · “can be” needs one picture · Some/No pair ⇒ either', 'options (a) only I (b) only II (c) either (d) neither (e) both']], {txt:true})}</section>
<section class="panel"><h3>Where marks are lost</h3><ul class="clean">
 <li>Repeating an element in roster form, or forgetting 0 in the whole numbers.</li>
 <li>Mixing ∈ and ⊂; saying n(P(∅)) = 0.</li>
 <li>Writing (A ∪ B)′ = A′ ∪ B′ (De Morgan flips the sign).</li>
 <li>Adding n(A) + n(B) for overlapping groups; writing n(A ∩ B) inside the “A and B only” region of a three-set Venn.</li>
 <li>Reversing ordered pairs; calling the co-domain the range.</li>
 <li>Reading “or” as “exactly one”; treating the converse of an if–then as true.</li>
 <li>Using real-world knowledge in a syllogism; converting “All A are B” into “All B are A”; answering “neither” for a complementary pair.</li></ul>
 <p class="note"><b>Book slips</b> (Class 11 Applied Maths): <b>Ch 4</b> — Table 4.2 prints the distributive law as A ∩ (B ∩ C) = (A ∩ B) ∪ (A ∩ C) (it is A ∩ (B ∪ C)); the key gives n(P(∅)) = 0 (it is 1) and {1, 2, 3, 4} for the whole numbers below 5 (0 is missing); in the “{3} ∈ A” MCQ the key marks (a), but the false statement is (c); for “neither Maths nor Science” the key prints 79 (it is 21; 79 like at least one); A − B for even numbers and primes is infinite, not ∅; sin θ, cos θ on [0°, 90°] give [0, 1], not {0, 1}; the RBI case says 80 use none (the data give 70) and the NEP case 150 (the data give 110); the tests MCQ leaves out the 21 who failed both. <b>Ch 5</b> — the x² = y² key misses the pairs (x, x). <b>Ch 3</b> — practice Q12 (pens, markers, erasers): the key prints (d), but the complementary-pair rule gives (c). Every other example and answer here was recomputed independently.</p></section>`;

/* =========================================================================================
   DRILLS (also feed the dropdowns' "+ 5 new examples" and "+ random problem" in Section 14)
   Every generator builds its item with the same builders as the fixed examples, so d and res are re-checked by the test.
   ========================================================================================= */
const G = (it, o) => Object.assign({q:it.q, steps:it.steps, d:it.d, res:it.res, t:strip(it.q).slice(0, 64)}, it.txt ? {txt:it.txt} : {}, it.sol ? {sol:it.sol} : {}, ansSpec(it, o));
const rset = (U, lo, hi) => { let s; do { s = U.filter(() => Math.random() < 0.45); } while (s.length < lo || s.length > hi); return s; };
const WORDS = ['BANANA', 'COMMERCE', 'ACCOUNTANCY', 'BUSINESS', 'ECONOMICS', 'INVESTMENT', 'DIVIDEND', 'TAXATION', 'BALANCE', 'LEDGER', 'PROFIT', 'MARKET', 'DEBENTURE', 'CURRENCY', 'ASSESSMENT', 'SUCCESS'];
defDrill('lang', {sec:'lang', title:'Roster & set-builder', gens:[
  () => { const k = pick([3, 4, 6, 7, 8]), a = rnd(1, 20), b = a + rnd(15, 30);
    return G(rosItem('', '', {cand:range(a, b), rule:`x % ${k} === 0`, desc:`multiple of ${k}`}, `Write {x ∈ N : ${a} ≤ x ≤ ${b}, x is a multiple of ${k}} in roster form.`, [`Start at the first multiple of ${k} that is at least ${a}, and keep adding ${k}.`])); },
  () => { const w = pick(WORDS), n = Math.random() < 0.5;
    return G(rosItem('', '', Object.assign({w}, n ? {ask:'n'} : {}), n ? `How many elements does the set of letters of ${w} have?` : `Write the set of letters of ${w} in roster form.`, [`Read ${[...w].join(', ')} and keep each letter once.`])); },
  () => { const a = rnd(-6, 2), b = a + rnd(3, 7), s1 = pick(['<', '≤']), s2 = pick(['<', '≤']);
    const rule = `x ${s1 === '<' ? '>' : '>='} ${a} && x ${s2 === '<' ? '<' : '<='} ${b}`;
    return G(rosItem('', '', {cand:range(a - 3, b + 3), rule, desc:`${nn(a)} ${s1} x ${s2} ${nn(b)}`}, `Write {x ∈ Z : ${nn(a)} ${s1} x ${s2} ${nn(b)}} in roster form.`, [`“${s1}” ${s1 === '<' ? 'leaves out' : 'keeps'} ${nn(a)}; “${s2}” ${s2 === '<' ? 'leaves out' : 'keeps'} ${nn(b)}.`])); },
  () => { const a = rnd(1, 40), b = a + rnd(12, 25);
    return G(rosItem('', '', {cand:range(a, b), rule:'prime(x)', desc:'prime'}, `Write the set of prime numbers between ${a} and ${b} (inclusive) in roster form.`, ['A prime has exactly two factors, 1 and itself.'])); },
  () => { const N = pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 48, 60, 72]);
    return G(rosItem('', '', {cand:range(1, N), rule:`${N} % x === 0`, desc:`x divides ${N}`, ask:'n'}, `A = {x ∈ N : x is a factor of ${N}}. Find n(A).`, [`Pair the factors of ${N}: a × b = ${N}.`])); }]});
defDrill('subsets', {sec:'subsets', title:'Subsets & 2ⁿ', gens:[
  () => { const n = rnd(2, 7), ask = pick(['all', 'proper', 'ne', 'pne', 'with']), S = range(1, n), W = {all:'subsets', proper:'proper subsets', ne:'non-empty subsets', pne:'non-empty proper subsets', with:'subsets containing 1'};
    return G(powItem('', '', {S, ask, x:1}, `A = ${fmtS(S)}. How many ${W[ask]} does A have?`, [`n(A) = ${n}; every element is in or out.`])); },
  () => { const n = rnd(2, 9), N = 2 ** n;
    return G(pyItem('', '', `[n for n in range(0, 20) if 2**n == ${N}][0]`, n, `The power set of A has ${N} elements. How many elements does A have?`, [`n(P(A)) = 2ⁿ = ${N}.`, `2<sup>${n}</sup> = ${N}.`, `Answer: <b>n(A) = ${n}</b>`], null, {S:range(1, n)})); },
  () => { const n = rnd(3, 5), r = rnd(1, n - 1), S = ['a', 'b', 'c', 'd', 'e'].slice(0, n);
    return G(powItem('', '', {S, ask:'size', r}, `How many subsets of ${fmtS(S)} have exactly ${r} element${r > 1 ? 's' : ''}?`, ['List them by size, or count with ⁿCᵣ (Ch 8).'])); }]});
defDrill('ops', {sec:'ops', title:'Set operations', gens:[
  () => { const U = range(1, rnd(8, 12)), A = rset(U, 3, 6), B = rset(U, 3, 6), e = pick(SG_BANK[2]);
    return G(opsItem('', '', {U, S:{A, B}, k:2, e}, `U = ${fmtS(U)}, A = ${fmtS(A)}, B = ${fmtS(B)}. Find ${sxShow(e)}.`, [])); },
  () => { const U = range(1, rnd(9, 12)), A = rset(U, 3, 6), B = rset(U, 3, 6), C = rset(U, 3, 6), e = pick(SG_BANK[3]);
    return G(opsItem('', '', {U, S:{A, B, C}, k:3, e}, `U = ${fmtS(U)}, A = ${fmtS(A)}, B = ${fmtS(B)}, C = ${fmtS(C)}. Find ${sxShow(e)}.`, [])); }]});
const LAWBANK = [['(A∪B)′', 'A′∩B′'], ['(A∪B)′', 'A′∪B′'], ['(A∩B)′', 'A′∪B′'], ['(A∩B)′', 'A′∩B′'], ['A-B', 'A∩B′'], ['A-B', 'B-A'], ['A∩(B∪C)', '(A∩B)∪(A∩C)'], ['A∩(B∪C)', '(A∩B)∪C'], ['A∪(B∩C)', '(A∪B)∩(A∪C)'],
  ['A∪(B∩C)', '(A∪B)∩C'], ['A-(B∪C)', '(A-B)∩(A-C)'], ['A-(B∩C)', '(A-B)∪(A-C)'], ['A-(B∩C)', '(A-B)∩(A-C)'], ['(A-B)∪B', 'A∪B'], ['(A-B)∪B', 'A'], ['A∩(A∪B)', 'A'], ['A∪(A∩B)', 'B'], ['(A∪B)-C', '(A-C)∪(B-C)'], ['(A∩B)-C', 'A∩(B-C)'], ['A′∪B', '(A-B)′'], ['(A′)′', 'A'], ['A∪A′', 'U'], ['A∩A′', 'A']];
defDrill('laws', {sec:'laws', title:'Is it a law?', gens:[
  () => { const [l, r] = pick(LAWBANK), sw = Math.random() < 0.5, k = /C/.test(l + r) ? 3 : 2;
    return G(lawItem('', '', {k, l:sw ? r : l, r:sw ? l : r}, `Is ${sxShow(sw ? r : l)} = ${sxShow(sw ? l : r)} for all sets? (yes / no)`, [])); }]});
defDrill('count2', {sec:'count2', title:'Two-set counting', gens:[
  () => { const both = rnd(5, 40), oa = rnd(5, 60), ob = rnd(5, 60), out = rnd(0, 30), U = both + oa + ob + out, a = oa + both, b = ob + both, ask = pick([['A-B', 'Only A'], ['B-A', 'Only B'], ['(A∪B)′', 'Neither'], ['A∪B', 'At least one']]);
    return G(cntItem('', '', 2, ['A', 'B'], [['U', U], ['A', a], ['B', b], ['A∩B', both]], [ask], `n(U) = ${U}, n(A) = ${a}, n(B) = ${b}, n(A ∩ B) = ${both}. Find: ${ask[1].toLowerCase()} (n(${sxShow(ask[0])})).`)); },
  () => { const both = rnd(3, 30), oa = rnd(5, 50), ob = rnd(5, 50), un = both + oa + ob, ctx = pick([['tea', 'coffee', 'people'], ['UPI', 'cards', 'customers'], ['English', 'Hindi', 'speakers'], ['shares', 'mutual funds', 'investors']]);
    return G(cntItem('', '', 2, [ctx[0], ctx[1]], [['A∪B', un, 'Everyone'], ['A', oa + both, `n(${ctx[0]})`], ['B', ob + both, `n(${ctx[1]})`]], [['A∩B', 'Both']], `Each of ${un} ${ctx[2]} uses ${ctx[0]} or ${ctx[1]} (or both): ${oa + both} use ${ctx[0]} and ${ob + both} use ${ctx[1]}. How many use both?`)); },
  () => { const U = pick([100, 200, 500, 1000]), a = rnd(Math.round(U * 0.5), Math.round(U * 0.9)), b = rnd(Math.round(U * 0.3), Math.round(U * 0.8)), lo = Math.max(0, a + b - U);
    return lo > 0 ? G(leastItem('', '', {U, a, b}, `Of ${U} customers, ${a} like product A and ${b} like product B. At least how many like both?`, ['A', 'B']), {part:0}) : G(cntItem('', '', 2, ['A', 'B'], [['U', U], ['A', a], ['B', b], ['A∩B', Math.min(a, b) - 1]], [['(A∪B)′', 'Neither']], `n(U) = ${U}, n(A) = ${a}, n(B) = ${b}, n(A ∩ B) = ${Math.min(a, b) - 1}. Find the number in neither.`)); }]});
defDrill('count3', {sec:'count3', title:'Three-set counting', gens:[
  () => { const v = [rnd(0, 25), rnd(5, 40), rnd(5, 40), rnd(1, 15), rnd(5, 40), rnd(1, 15), rnd(1, 15), rnd(1, 10)], tot = m => v.reduce((s, x, r) => s + (m >> r & 1 ? x : 0), 0);
    const facts = [['U', tot(255)], ['A', tot(sxMask('A', 3))], ['B', tot(sxMask('B', 3))], ['C', tot(sxMask('C', 3))], ['A∩B', tot(sxMask('A∩B', 3))], ['B∩C', tot(sxMask('B∩C', 3))], ['A∩C', tot(sxMask('A∩C', 3))], ['A∩B∩C', v[7]]];
    const ask = pick([['#1', 'Exactly one'], ['#2', 'Exactly two'], ['(A∪B∪C)′', 'None'], ['A-(B∪C)', 'Only A'], ['(A∩B)-C', 'A and B only'], ['A∪B∪C', 'At least one'], ['C-(A∪B)', 'Only C']]);
    return G(cntItem('', '', 3, ['A', 'B', 'C'], facts, [ask], `n(U) = ${facts[0][1]}, n(A) = ${facts[1][1]}, n(B) = ${facts[2][1]}, n(C) = ${facts[3][1]}, n(A ∩ B) = ${facts[4][1]}, n(B ∩ C) = ${facts[5][1]}, n(A ∩ C) = ${facts[6][1]}, n(A ∩ B ∩ C) = ${v[7]}. Find: ${ask[1].toLowerCase()}.`)); }]});
defDrill('prod', {sec:'prod', title:'Ordered pairs & A × B', gens:[
  () => { const p = rnd(1, 5), q = rnd(1, 5), ask = pick(['n', 'nrel']), A = range(1, p), B = ['a', 'b', 'c', 'd', 'e'].slice(0, q);
    return G(prodItem('', '', {A, B, ask}, ask === 'n' ? `n(A) = ${p}, n(B) = ${q}. Find n(A × B).` : `A = ${fmtS(A)}, B = ${fmtS(B)}. How many relations are there from A to B?`, [])); },
  () => { const A = sampleK([1, 2, 3, 4, 5], rnd(2, 3)).sort((x, y) => x - y), B = sampleK(['x', 'y', 'z'], 2).sort(), rev = Math.random() < 0.4;
    return G(prodItem('', '', {A, B, ask:rev ? 'rev' : 'list'}, `A = ${fmtS(A)}, B = ${fmtS(B)}. Write ${rev ? 'B × A' : 'A × B'} in roster form.`, [])); },
  () => { const x = rnd(-6, 9), y = rnd(-6, 9), a = rnd(1, 6), b = rnd(1, 6), m = rnd(2, 4), c = m * x + a, dd = y - b;
    return G(pyItem('', '', `[[x, y] for x in range(-30, 31) for y in range(-30, 31) if (${m} * x + ${a}, y - ${b}) == (${c}, ${dd})]`, [[x, y]], `If (${m}x + ${a}, y − ${b}) = (${nn(c)}, ${nn(dd)}), find x and y.`,
      [`First entries: ${m}x + ${a} = ${nn(c)} ⇒ ${m}x = ${nn(c - a)} ⇒ x = ${nn(x)}.`, `Second entries: y − ${b} = ${nn(dd)} ⇒ y = ${nn(y)}.`, `Answer: <b>x = ${nn(x)}, y = ${nn(y)}</b>`], null, {match:[[`${m}x + ${a}`, nn(c)], [`y − ${b}`, nn(dd)]]}), {ansText:`x = ${nn(x)}, y = ${nn(y)}`, more:{check:chkNums([x, y], true), ph:'x, y'}}); }]});
const RELR = [['y === x + 1', 'y = x + 1'], ['y === 2 * x', 'y = 2x'], ['x < y', 'x < y'], ['y % x === 0', 'x divides y'], ['x + y === 6', 'x + y = 6'], ['(x + y) % 2 === 0', 'x + y is even'], ['y === x * x', 'y = x²']];
defDrill('rel', {sec:'rel', title:'Relations', gens:[
  () => { const [rule, txt] = pick(RELR), A = range(1, rnd(3, 5)), B = range(1, rnd(5, 9)), ask = pick(['roster', 'dom', 'rng', 'n']);
    return G(relItem('', '', {A, B, rule, ruleTxt:txt, ask}, `A = ${fmtS(A)}, B = ${fmtS(B)}, R = {(x, y) : ${txt}, x ∈ A, y ∈ B}. Find ${{roster:'R in roster form', dom:'the domain of R', rng:'the range of R', n:'n(R)'}[ask]}.`, [])); }]});
const WEX = [['p∧q', 'A ∩ B', '{0} and {1}'], ['p∨q', 'A ∪ B', '{0} or {1}'], ['¬p', 'A′', 'not {0}'], ['p∧¬q', 'A − B', '{0} but not {1}'], ['¬p∧q', 'B − A', '{1} but not {0}'], ['¬(p∨q)', '(A ∪ B)′', 'neither {0} nor {1}'], ['p⊕q', '(A − B) ∪ (B − A)', 'exactly one of {0}, {1}'], ['¬(p∧q)', '(A ∩ B)′', 'not both {0} and {1}'], ['¬q', 'B′', 'not {1}']];
const WCTX = [['UPI', 'card'], ['tea', 'coffee'], ['newspaper', 'TV'], ['shares', 'gold'], ['app', 'website']];
defDrill('words', {sec:'words', title:'And, or, not', gens:[
  () => { const [e, sx, ph] = pick(WEX), [a, b] = pick(WCTX), reg = [rnd(5, 40), rnd(5, 60), rnd(5, 60), rnd(5, 50)], phrase = ph.replace('{0}', a).replace('{1}', b);
    return G(wordItem('', '', {e, sx, phrase, nm:[a, b], reg}, `A survey: ${reg[3]} use ${a} and ${b}, ${reg[1]} only ${a}, ${reg[2]} only ${b}, ${reg[0]} neither. How many: “${phrase}”?`, [])); }]});
const TVE = ['p→q', 'q→p', '¬p→q', 'p∧¬q', '¬(p∨q)', 'p↔q', '¬p∨q', 'p∨¬q', '¬(p∧q)', '(p∨q)∧¬p'];
const EQB = [['p→q', '¬q→¬p'], ['p→q', 'q→p'], ['p→q', '¬p→¬q'], ['q→p', '¬p→¬q'], ['p→q', '¬p∨q'], ['¬(p→q)', 'p∧¬q'], ['¬(p→q)', 'p→¬q'], ['¬(p∧q)', '¬p∨¬q'], ['¬(p∧q)', '¬p∧¬q'], ['¬(p∨q)', '¬p∧¬q'], ['p↔q', '(p→q)∧(q→p)'], ['p∨q', 'q∨p'], ['p→q', 'q∨¬p']];
defDrill('ifthen', {sec:'ifthen', title:'If–then & truth values', gens:[
  () => { const e = pick(TVE), p = Math.random() < 0.5, q = Math.random() < 0.5;
    return G(tvItem('', '', {e, vals:{p, q}}, `p is ${p ? 'true' : 'false'} and q is ${q ? 'true' : 'false'}. Is ${e} true or false?`, [`Put p = ${TF(p)}, q = ${TF(q)}; remember p → q is false only for T → F.`])); },
  () => { const [a, b] = pick(EQB), sw = Math.random() < 0.5;
    return G(eqvItem('', '', {a:sw ? b : a, b:sw ? a : b}, `Are ${sw ? b : a} and ${sw ? a : b} equivalent? (yes / no)`, [])); }]});
const QT = [[['traders', 'trader'], ['taxpayers', 'taxpayer']], [['clerks', 'clerk'], ['graduates', 'graduate']], [['banks', 'bank'], ['lenders', 'lender']], [['bonds', 'bond'], ['safe assets', 'safe asset']], [['shops', 'shop'], ['GST payers', 'GST payer']]];
const QF = ['all', 'no', 'some', 'somenot'];
defDrill('quant', {sec:'quant', title:'All, some, no', gens:[
  () => { const T = pick(QT), a = [pick(QF), 0, 1], b = Math.random() < 0.5 ? [pick(QF), 0, 1] : [pick(QF), 1, 0];
    return G(q2Item('', '', {T, a, b}, `“${stTxt(a, T)}” is true. Then “${stTxt(b, T)}” must be true, can be true, or cannot be true?`, [])); }]});
const SYT = [[['traders', 'trader'], ['taxpayers', 'taxpayer', 'Taxpayer'], ['exporters', 'exporter', 'Exporter']], [['banks', 'bank'], ['lenders', 'lender'], ['insurers', 'insurer']], [['clerks', 'clerk'], ['graduates', 'graduate', 'Graduate'], ['managers', 'manager', 'Manager']],
  [['shops', 'shop'], ['GST payers', 'GST payer', 'GST'], ['online sellers', 'online seller', 'Online']], [['bonds', 'bond'], ['safe assets', 'safe asset', 'Safe'], ['funds', 'fund']], [['cars', 'car'], ['vehicles', 'vehicle', 'Vehicle'], ['imports', 'import', 'Import']]];
defDrill('syll', {sec:'syll', title:'Syllogisms', gens:[
  () => { const T = pick(SYT), f1 = pick(['all', 'some', 'no']), f2 = pick(['all', 'some', 'no']);
    const p1 = f1 === 'all' ? [f1, 0, 1] : pick([[f1, 0, 1], [f1, 1, 0]]), p2 = f2 === 'all' ? pick([[f2, 1, 2], [f2, 2, 1]]) : pick([[f2, 1, 2], [f2, 2, 1]]);
    const cs = [['all', 0, 2], ['some', 0, 2], ['some', 2, 0], ['no', 0, 2], ['somenot', 0, 2], ['some', 1, 0], ['some', 2, 1], ['all', 2, 0], ['some', 0, 2, 'can'], ['all', 0, 2, 'can']];
    let c1, c2; do { c1 = pick(cs); c2 = pick(cs); } while (c1 === c2);
    return G(sylItem('', '', T, [p1, p2], c1, c2, [])); }]});

/* =========================================================================================
   QUIZ BANK (written right answer first; the quiz shuffles the options)
   ========================================================================================= */
const ARO = ['Both A and R are true, and R explains A', 'Both are true, but R does not explain A', 'A is true, R is false', 'A is false, R is true'];
QZ.bank = [
  {q:'Which of these is a set?', opts:['The vowels of the English alphabet', 'The rich people of Chennai', 'Some easy questions', 'The best shops in a market'], a:0, why:'Only the vowels are well-defined.'},
  {q:'The set of letters of BANANA has how many elements?', opts:['3', '6', '2', '4'], a:0, why:'{B, A, N}.'},
  {q:'{x ∈ Z : −2 < x ≤ 2} =', opts:['{−1, 0, 1, 2}', '{−2, −1, 0, 1, 2}', '{−1, 0, 1}', '{−2, −1, 0, 1}'], a:0, why:'−2 is excluded, 2 included.'},
  {q:'The whole numbers less than 4 are', opts:['{0, 1, 2, 3}', '{1, 2, 3}', '{0, 1, 2, 3, 4}', '{1, 2, 3, 4}'], a:0, why:'Whole numbers start at 0.'},
  {q:'A = {1, 2, {3}}. Which is false?', opts:['{3} ⊂ A', '{3} ∈ A', '1 ∈ A', '{1, 2} ⊂ A'], a:0, why:'{3} is an element, but 3 ∉ A, so {3} ⊄ A.'},
  {q:'n(P(A)) = 32. n(A) =', opts:['5', '6', '16', '32'], a:0, why:'2⁵ = 32.'},
  {q:'n(P(∅)) =', opts:['1', '0', '2', 'undefined'], a:0, why:'P(∅) = {∅}. (The book key prints 0.)'},
  {q:'The number of proper subsets of a set with 4 elements is', opts:['15', '16', '14', '8'], a:0, why:'2⁴ − 1.'},
  {q:'A ∩ ∅ =', opts:['∅', 'A', 'U', '{∅}'], a:0, why:'Nothing is in ∅.'},
  {q:'A − B equals', opts:['A ∩ B′', 'A′ ∩ B', 'A ∪ B′', 'B − A'], a:0, why:'In A and not in B.'},
  {q:'U = {1, …, 6}, A = {2, 4, 6}. A′ =', opts:['{1, 3, 5}', '{2, 4, 6}', '∅', '{1, 2, 3}'], a:0, why:'Everything in U outside A.'},
  {q:'If A ⊆ B, then A ∪ B =', opts:['B', 'A', 'A ∩ B', '∅'], a:0, why:'A adds nothing new to B.'},
  {q:'If A ⊆ B, then A ∩ B =', opts:['A', 'B', '∅', 'U'], a:0, why:'Every element of A is common.'},
  {q:'(A ∪ B)′ =', opts:['A′ ∩ B′', 'A′ ∪ B′', 'A ∩ B', 'A′ − B'], a:0, why:'De Morgan.'},
  {q:'The correct distributive law is', opts:['A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)', 'A ∩ (B ∩ C) = (A ∩ B) ∪ (A ∩ C)', 'A ∪ (B ∩ C) = (A ∪ B) ∪ (A ∪ C)', 'A ∩ (B ∪ C) = (A ∪ B) ∩ C'], a:0, why:'Table 4.2 of the book prints the second form, a slip.'},
  {q:'n(A) = 20, n(B) = 30, n(A ∩ B) = 8. n(A ∪ B) =', opts:['42', '50', '58', '38'], a:0, why:'20 + 30 − 8.'},
  {q:'n(U) = 50, n(A ∪ B) = 41. Those in neither:', opts:['9', '41', '50', '91'], a:0, why:'50 − 41.'},
  {q:'n(A) = 25, n(A ∩ B) = 10. Only A =', opts:['15', '35', '10', '25'], a:0, why:'25 − 10.'},
  {q:'Of 1,000 people, 720 like A and 450 like B. The least number who like both is', opts:['170', '270', '0', '450'], a:0, why:'720 + 450 − 1,000.'},
  {q:'Three-set pair overlaps 9, 11, 8 and all three 3. Exactly two =', opts:['19', '28', '25', '22'], a:0, why:'28 − 3 × 3 = 19.'},
  {q:'n(A ∪ B ∪ C) needs which last term?', opts:['+ n(A ∩ B ∩ C)', '− n(A ∩ B ∩ C)', '+ 3 n(A ∩ B ∩ C)', 'nothing'], a:0, why:'The centre is added back after the pairs remove it three times.'},
  {q:'If (x − 1, y + 2) = (3, 5), then (x, y) =', opts:['(4, 3)', '(2, 3)', '(4, 7)', '(3, 5)'], a:0, why:'x − 1 = 3, y + 2 = 5.'},
  {q:'n(A) = 2, n(B) = 3. The number of relations from A to B is', opts:['64', '6', '32', '9'], a:0, why:'2⁶ = 64.'},
  {q:'A × B = ∅ when', opts:['A = ∅ or B = ∅', 'A = B', 'A ∩ B = ∅', 'never'], a:0, why:'No first entry (or no second entry) is available.'},
  {q:'A = {1, 2}, B = {2, 3}. (A × B) ∩ (B × A) =', opts:['{(2, 2)}', '∅', '{(1, 3)}', '{(2, 3), (3, 2)}'], a:0, why:'Both entries must be in A ∩ B = {2}.'},
  {q:'R = {(1, 4), (2, 5), (3, 6)}. The range of R is', opts:['{4, 5, 6}', '{1, 2, 3}', '{1, …, 6}', '{(4, 5, 6)}'], a:0, why:'Second entries.'},
  {q:'R = {(x, y) : x > y} on {1, 2, 3}. n(R) =', opts:['3', '6', '9', '2'], a:0, why:'(2, 1), (3, 1), (3, 2).'},
  {q:'The co-domain of a relation from A to B is', opts:['B', 'the range', 'A', 'A × B'], a:0, why:'The range is only the part of B that is used.'},
  {q:'“Customers who use UPI or cards” in set form is', opts:['U ∪ C', 'U ∩ C', 'U − C', '(U ∩ C)′'], a:0, why:'Inclusive or = union.'},
  {q:'“Neither A nor B” is', opts:['A′ ∩ B′', 'A′ ∪ B′', '(A ∩ B)′', 'A − B'], a:0, why:'= (A ∪ B)′.'},
  {q:'p is false and q is true. p → q is', opts:['true', 'false', 'undefined', 'the same as q → p'], a:0, why:'A false “if” part makes the statement true.'},
  {q:'The converse of p → q is', opts:['q → p', '¬q → ¬p', '¬p → ¬q', 'p ∧ ¬q'], a:0, why:'Swap only.'},
  {q:'Which is equivalent to p → q?', opts:['¬q → ¬p', 'q → p', '¬p → ¬q', 'p ∧ q'], a:0, why:'The contrapositive.'},
  {q:'The negation of “If it rains, I stay in” is', opts:['It rains and I do not stay in', 'If it does not rain, I go out', 'If I stay in, it rains', 'It does not rain and I stay in'], a:0, why:'¬(p → q) ≡ p ∧ ¬q.'},
  {q:'The negation of “Some products are defective” is', opts:['No product is defective', 'Some products are not defective', 'All products are defective', 'All products are good and some are defective'], a:0, why:'Some ↔ No.'},
  {q:'“All A are B” is true. Then “All B are A” is', opts:['not certain', 'true', 'false', 'the negation'], a:0, why:'A may be a smaller circle inside B.'},
  {q:'“No A is B” converts to', opts:['No B is A', 'All B are A', 'Some B are A', 'Some A are B'], a:0, why:'Disjoint both ways.'},
  {q:'All A are B. Some C are A. Which follows?', opts:['Some C are B', 'All C are B', 'No C is B', 'All B are C'], a:0, why:'Some + All ⇒ Some: the C’s that are A are inside B.'},
  {q:'All A are B. Some B are C. Which follows?', opts:['None of these', 'Some A are C', 'All A are C', 'No A is C'], a:0, why:'All + Some ⇒ nothing definite.'},
  {q:'Some A are B. No B is C. Which follows?', opts:['Some A are not C', 'No A is C', 'Some A are C', 'All A are C'], a:0, why:'Some + No ⇒ Some … not.'},
  {q:'In a syllogism you must', opts:['treat the statements as true even if they sound wrong', 'use what you know about the real world', 'reject odd statements', 'assume “some” means “not all”'], a:0, why:'The book’s rule: assume the statements are true.'},
  {q:'A: A × B and B × A have the same number of elements.<br>R: n(A × B) = n(A) · n(B).', type:'Assertion–Reason', opts:ARO, a:0, why:'Both counts are n(A) · n(B) = n(B) · n(A), which is why A holds.'},
  {q:'A: If A ⊆ B and B ⊆ C, then A ∪ B = B.<br>R: If A ⊆ B, then A ∪ B = A.', type:'Assertion–Reason', opts:ARO, a:2, why:'A is true; R is false (A ∪ B = B when A ⊆ B).'},
  {q:'A: {3, 4} ⊂ {1, 2, {3, 4}}.<br>R: x ∈ A ⇒ {x} ⊆ A.', type:'Assertion–Reason', opts:ARO, a:3, why:'{3, 4} is an element, not a subset; R is true.'},
  {q:'A: P(∅) has exactly one element.<br>R: the only subset of ∅ is ∅ itself.', type:'Assertion–Reason', opts:ARO, a:0, why:'P(∅) = {∅} because of R.'},
  {q:'A: “if p then q” and “if not q then not p” are equivalent.<br>R: they have the same truth table.', type:'Assertion–Reason', opts:ARO, a:0, why:'Equivalent means exactly that.'}];
const READY = [
  {s:'lang', q:'Which is written in roster form?', opts:['{2, 4, 6}', '{x : x is even, x < 7}', 'the even numbers below 7', 'x < 7'], a:0, why:'Roster lists the elements.'},
  {s:'lang', q:'The set of letters of LEDGER is', opts:['{L, E, D, G, R}', '{L, E, D, G, E, R}', '{L, D, G, R}', '{E, R}'], a:0, why:'E appears twice but is written once.'},
  {s:'subsets', q:'How many subsets does {a, b} have?', opts:['4', '2', '3', '1'], a:0, why:'∅, {a}, {b}, {a, b}.'},
  {s:'ops', q:'A = {1, 2, 3}, B = {3, 4}. A ∪ B =', opts:['{1, 2, 3, 4}', '{3}', '{1, 2}', '{1, 2, 3, 3, 4}'], a:0, why:'Everything in at least one, written once.'},
  {s:'ops', q:'A = {1, 2, 3}, B = {3, 4}. A ∩ B =', opts:['{3}', '{1, 2, 3, 4}', '∅', '{4}'], a:0, why:'Only 3 is in both.'},
  {s:'laws', q:'“Not (tall or fast)” means', opts:['not tall and not fast', 'not tall or not fast', 'tall and fast', 'tall but not fast'], a:0, why:'De Morgan.'},
  {s:'count2', q:'15 like tea, 10 like coffee, 4 like both. How many like at least one?', opts:['21', '25', '29', '19'], a:0, why:'15 + 10 − 4.'},
  {s:'count3', q:'In a three-circle Venn diagram, how many regions are there (including outside)?', opts:['8', '7', '6', '9'], a:0, why:'2³ = 8.'},
  {s:'prod', q:'Is (2, 5) the same as (5, 2)?', opts:['No: order matters in an ordered pair', 'Yes', 'Only for sets', 'Only if 2 = 5'], a:0, why:'Different first entries.'},
  {s:'rel', q:'R = {(1, a), (2, b)}. Its domain is', opts:['{1, 2}', '{a, b}', '{1, 2, a, b}', '{(1, a)}'], a:0, why:'First entries.'},
  {s:'words', q:'“Bought shoes and socks” is', opts:['S ∩ K', 'S ∪ K', 'S − K', 'S′'], a:0, why:'And = intersection.'},
  {s:'ifthen', q:'“If you score 90, you get a prize.” You scored 95 and got no prize. The promise was', opts:['broken', 'kept', 'not tested', 'true'], a:0, why:'p true, q false.'},
  {s:'quant', q:'One unpaid invoice is enough to make which statement false?', opts:['All invoices are paid', 'Some invoices are paid', 'Some invoices are unpaid', 'No invoice is paid'], a:0, why:'“All” is broken by one counter-example.'},
  {s:'syll', q:'All A are B and all B are C. Then', opts:['all A are C', 'all C are A', 'no A is C', 'nothing follows'], a:0, why:'A inside B inside C.'}].map(mixQ);

setupFoundation({id:'fnd05', ready:READY, groups:[
  ['Begin', [['start', 'Start here']]],
  ['Sets', [['lang', 'Set language: roster & rule'], ['subsets', 'Subsets & the power set'], ['ops', 'Operations & the Venn shader'], ['laws', 'Laws & De Morgan']]],
  ['Counting with Venn', [['count2', 'Counting with two sets'], ['count3', 'Three-set surveys']]],
  ['Pairs & relations', [['prod', 'Ordered pairs & A × B'], ['rel', 'Relations: arrows, domain, range']]],
  ['Logic language', [['words', 'And, or, not'], ['ifthen', 'If–then & contrapositive'], ['quant', 'All, some, no'], ['syll', 'Syllogisms with Venn']]],
  ['Bridge', [['bridge', 'Where it is used']]],
  ['Practice', [['ex', 'Exam questions'], ['quiz', 'Quiz'], ['sheet', 'Formula sheet & traps']]]]});
