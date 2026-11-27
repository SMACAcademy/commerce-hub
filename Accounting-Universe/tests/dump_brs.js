/* Writes the classic and a sample of generated BRS problems with the engine's answers, for tests/expected_m6f.py. */
'use strict';
for (const f of ['money', 'accounts', 'actions', 'books', 'business', 'errors', 'rectify', 'depreciation', 'provisions', 'daybooks', 'gst', 'brs']) require(`../engine/${f}.js`);
require('../packs/class11.js'); require('../packs/generator.js');
const AU = globalThis.AU, P = AU.packs.class11, G = AU.gen, out = [];
const res = r => ({result: r.result, plus: r.brs.plus, minus: r.brs.minus, sides: r.brs.rows.map(x => [x.kind, x.side, x.amt]), amendedClose: r.amendedClose == null ? null : r.amendedClose,
  amendedTot: r.amended ? r.amended.tot : null, cbClose: r.cbClose == null ? null : r.cbClose, pbClose: r.pbClose == null ? null : r.pbClose, addLess: r.brs.addLess.result * (r.brs.addLess.od ? -1 : 1)});
P.BRS_CASES.forEach(c => out.push({id: c.id, problem: c, engine: res(AU.brs.solveCase(c))}));
for (const lv of ['E', 'M', 'H']) for (let s = 1; s <= 60; s++) { const c = G.brsCase(lv, s); out.push({id: c.id, problem: c, engine: res(AU.brs.solveCase(c))}); }
for (const th of G.THEMES) for (const lv of ['E', 'M', 'H']) for (let s = 1; s <= 3; s++) { const c = G.brsExtract(lv, s, th.id); out.push({id: `${c.id}-${th.id}`, problem: c, engine: res(AU.brs.solveCase(c))}); }
// a running business: ABC Traders' bank column and the bank's statement, checked as an extract
const fb = AU.brs.fromBusiness(P.load(P.ABC_DEMO));
const rup = v => v / 100;
out.push({id: 'abc-bank', problem: {kind: 'extract', cb: {open: 0, rows: fb.spec.cb.rows.map(r => Object.assign({}, r, {amt: rup(r.amt)}))}, pb: {open: 0, rows: fb.spec.pb.rows.map(r => Object.assign({}, r, {wd: r.wd && rup(r.wd), dep: r.dep && rup(r.dep)}))}},
  engine: {result: fb.brs.result, plus: fb.brs.plus, minus: fb.brs.minus, sides: fb.brs.rows.map(x => [x.kind, x.side, x.amt]), amendedClose: null, amendedTot: null, cbClose: fb.cbClose, pbClose: fb.pbClose, addLess: fb.brs.addLess.result * (fb.brs.addLess.od ? -1 : 1)}});
process.stdout.write(JSON.stringify(out));
