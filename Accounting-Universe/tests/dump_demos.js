/* Writes a sample of generated demos as JSON (transactions + the engine's figures) for tests/expected_m5.py to recompute. */
'use strict';
for (const f of ['money', 'accounts', 'actions', 'books', 'business', 'errors', 'rectify']) require(`../engine/${f}.js`);
require('../packs/generator.js');
const AU = globalThis.AU, out = [];
for (const t of AU.gen.TOPICS) for (const level of ['E', 'M', 'H']) for (let seed = 1; seed <= 6; seed++) {
  const d = AU.gen.make({topic: t.id, level, seed}), k = d.business.books(), s = k.statements;
  out.push({id: d.id, txns: d.txns, engine: {dr: k.tb.totalDr, cr: k.tb.totalCr, cash: k.bal('cash'), bank: k.bal('bank'),
    gp: s.ready ? s.trading.gp : null, np: s.ready ? s.pl.np : null, bs: s.ready ? s.bs.totalAssets : null}});
}
process.stdout.write(JSON.stringify(out));
