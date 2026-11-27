/* Writes the classic and a sample of generated depreciation problems with the engine's answers, for tests/expected_m6b.py. */
'use strict';
for (const f of ['money', 'accounts', 'actions', 'books', 'business', 'errors', 'rectify', 'depreciation']) require(`../engine/${f}.js`);
require('../packs/class11.js'); require('../packs/generator.js');
const AU = globalThis.AU, P = AU.packs.class11, out = [];
const dump = c => { const r = AU.dep.solve(AU.gen.depSpec(c));
  out.push({id: c.id, problem: c, engine: {dep: r.years.map(y => y.dep), sales: r.years.flatMap(y => y.sales).map(s => [s.id, s.bookValue, s.result]),
    asset: r.ledgers[r.names.A].closing, prov: r.names.PROV in r.ledgers ? -r.ledgers[r.names.PROV].closing : null, bookValue: r.years[r.years.length - 1].bookValue,
    disposalClosed: r.names.DISP in r.ledgers ? r.ledgers[r.names.DISP].closing === 0 : null}}); };
P.DEP_CASES.forEach(dump);
for (const lv of ['E', 'M', 'H']) for (let s = 1; s <= 30; s++) dump(AU.gen.depCase(lv, s));
process.stdout.write(JSON.stringify(out));
