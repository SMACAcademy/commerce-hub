/* Writes rectification cases as JSON (correct entries, errors, the engine's answers) for tests/expected_m6.py to recompute. */
'use strict';
for (const f of ['money', 'accounts', 'actions', 'books', 'business', 'errors', 'rectify']) require(`../engine/${f}.js`);
require('../packs/class11.js'); require('../packs/generator.js');
const AU = globalThis.AU, P = AU.packs.class11, out = [];
const dump = (id, c) => out.push({id, stage: c.stage, errs: c.errs, np: c.npCorrect,
  journal: c.base.journal.map(j => ({n: j.index + 1, lines: j.lines.map(l => [l.acc, l.side, l.amt])})),
  engine: {wrongDr: c.wrong.tb.totalDr, wrongCr: c.wrong.tb.totalCr, npBooks: c.npBooks, proved: c.proved,
    sols: c.sols.map(s => ({kind: s.kind, sided: s.sided, note: s.note, profit: s.profit, lines: s.lines.map(l => [l.acc, l.side, l.amt])}))}});
P.RECT_CASES.forEach(c0 => dump(c0.id, AU.gen.rectBuild(P.rectBooks(c0.books), c0.errs, c0.stage)));
for (const lv of ['E', 'M', 'H']) for (let s = 1; s <= 10; s++) { const c = AU.gen.rectCase(lv, s); dump(c.id, c); }
process.stdout.write(JSON.stringify(out));
