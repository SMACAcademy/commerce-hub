/* Writes the classic and a sample of generated Chapter 16 problems with the engine's answers, for tests/expected_m6c.py. */
'use strict';
for (const f of ['money', 'accounts', 'actions', 'books', 'business', 'errors', 'rectify', 'depreciation', 'provisions']) require(`../engine/${f}.js`);
require('../packs/class11.js'); require('../packs/generator.js');
const AU = globalThis.AU, P = AU.packs.class11, out = [];
const balanced = es => es.every(e => e.lines.filter(l => l.side === 'dr').reduce((t, l) => t + l.amt, 0) === e.lines.filter(l => l.side === 'cr').reduce((t, l) => t + l.amt, 0));
const dump = c => {
  const r = AU.prov.solveCase(c); let e;
  if (r.kind === 'pdd') e = {years: r.years.map(y => [y.totalBD, y.newPdd, y.charge, y.bs.net]), pddClose: -r.ledgers[r.names.PDD].closing, bdClose: r.ledgers[r.names.BD].closing,
    balanced: r.years.every(y => balanced(y.entries)), plSide: r.years.map(y => y.pl.side)};
  else if (r.kind === 'secret') e = {hidden: r.rows.map(x => [x.shown, x.proper, x.hidden]), total: r.total};
  else e = {amts: r.rows.map(x => x.amt), left: r.left, balanced: balanced(r.entries), n: r.entries.length};
  out.push({id: c.id, problem: c, engine: e});
};
P.PR_CASES.forEach(dump);
for (const t of ['pdd', 'secret', 'reserve']) for (const lv of ['E', 'M', 'H']) for (let s = 1; s <= 30; s++) dump(AU.gen.provCase(t, lv, s));
process.stdout.write(JSON.stringify(out));
