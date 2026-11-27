/* Writes the classic and a sample of generated GST problems with the engine's answers, for tests/expected_m6e.py. */
'use strict';
for (const f of ['money', 'accounts', 'actions', 'books', 'business', 'errors', 'rectify', 'depreciation', 'provisions', 'daybooks', 'gst']) require(`../engine/${f}.js`);
require('../packs/class11.js'); require('../packs/generator.js');
const AU = globalThis.AU, P = AU.packs.class11, out = [];
const res = r => r.kind === 'chain' ? {paid: r.stages.map(s => s.paid), total: r.total, consumer: r.consumer}
  : {input: r.input, output: r.output, pay: r.pay, carry: r.carry, rows: r.rows.map(x => x.total), journal: r.all.reduce((t, e) => t + e.lines.filter(l => l.side === 'dr').reduce((a, l) => a + l.amt, 0), 0),
    balanced: r.all.every(e => e.lines.filter(l => l.side === 'dr').reduce((a, l) => a + l.amt, 0) === e.lines.filter(l => l.side === 'cr').reduce((a, l) => a + l.amt, 0))};
P.GST_CASES.forEach(c => out.push({id: c.id, problem: c, engine: res(AU.gst.solveCase(c))}));
for (const lv of ['E', 'M', 'H']) for (let s = 1; s <= 40; s++) { const c = AU.gen.gstCase(lv, s); out.push({id: c.id, problem: c, engine: res(AU.gst.solveCase(c))}); }
process.stdout.write(JSON.stringify(out));
