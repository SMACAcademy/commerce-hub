/* Writes the classic and a sample of generated subsidiary-book problems with the engine's answers, for tests/expected_m6d.py. */
'use strict';
for (const f of ['money', 'accounts', 'actions', 'books', 'business', 'errors', 'rectify', 'depreciation', 'provisions', 'daybooks']) require(`../engine/${f}.js`);
require('../packs/class11.js'); require('../packs/generator.js');
const AU = globalThis.AU, P = AU.packs.class11, out = [];
const res = r => r.kind === 'petty' ? {tot: r.tot, spent: r.spent, balance: r.balance} : {cash: r.cb.close.cash, bank: r.cb.close.bank, totCash: r.cb.tot.cash, totBank: r.cb.tot.bank,
  day: Object.fromEntries(Object.entries(r.day).map(([k, b]) => [k, b.total])), jp: r.jp.length, parties: r.parties};
P.SB_CASES.forEach(c => out.push({id: c.id, problem: c, engine: res(AU.sub.solveCase(c))}));
const TOPIC = {E: ['cashbank', 'E'], M: ['credit', 'M'], H: ['mixed', 'M']};
for (const lv of ['E', 'M', 'H']) for (let s = 1; s <= 30; s++) {
  const [topic, l] = TOPIC[lv], spec = {topic, level: l, seed: s, theme: AU.gen.THEMES[s % 10].id}, r = AU.sub.solveCase({kind: 'biz', spec});
  const k = r.business.books();
  out.push({id: `${lv}${s}`, problem: {kind: 'biz', spec}, txns: r.business.active.map(t => ({action: t.action, params: t.params})), engine: res(r),
    ledger: {cash: k.bal('cash'), bank: k.bal('bank'), purchases: k.bal('purchases'), sales: -k.bal('sales')}});
}
process.stdout.write(JSON.stringify(out));
