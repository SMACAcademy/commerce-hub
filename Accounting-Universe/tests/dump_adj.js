/* Writes the classic and a sample of generated adjustment problems with the engine's answers, for tests/expected_m6g.py. */
'use strict';
for (const f of ['money', 'accounts', 'actions', 'books', 'business', 'errors', 'rectify', 'depreciation', 'provisions', 'daybooks', 'gst', 'brs', 'adjust']) require(`../engine/${f}.js`);
require('../packs/class11.js'); require('../packs/generator.js');
const AU = globalThis.AU, P = AU.packs.class11, G = AU.gen, out = [];
const res = r => ({gp: r.gp, np: r.np, bsTotal: r.bsTotal, capClose: r.capClose, mgr: r.mgr, pddCharge: r.pddCharge, pdisc: r.pdisc, debtors: r.debtors, loanOut: r.loanOut,
  icAmt: r.icAmt, idwAmt: r.idwAmt, tradingTotal: r.tradingTotal, plTotal: r.plTotal, entriesBalance: r.entries.every(e => e.lines.filter(l => l[1] === 'dr').reduce((t, l) => t + l[2], 0) === e.lines.filter(l => l[1] === 'cr').reduce((t, l) => t + l[2], 0)),
  effects: r.effects.map(e => [e.t, e.places.length])});
P.ADJ_CASES.forEach(c => out.push({id: c.id, problem: c, engine: res(AU.adj.solveCase(c))}));
for (const lv of ['E', 'M', 'H']) for (let s = 1; s <= 60; s++) { const c = G.adjCase(lv, s); out.push({id: c.id, problem: c, engine: res(AU.adj.solveCase(c))}); }
process.stdout.write(JSON.stringify(out));
