/* Engine tests: node --test Accounting-Universe/tests/
   Expected figures were worked out independently in tests/expected.py. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['money', 'accounts', 'actions', 'books', 'business', 'errors', 'rectify', 'depreciation', 'provisions', 'daybooks', 'gst', 'brs', 'adjust']) require(`../engine/${f}.js`);
require('../packs/generator.js');
require('../packs/class11.js');
require('../packs/exam.js'); require('../packs/traps.js'); require('../packs/labquiz.js');
const AU = globalThis.AU, rs = AU.money.rs, P = AU.packs.class11;
const fresh = () => new AU.Business({name: 'ABC Traders'});
const add = (b, action, params, date) => { const r = b.add(action, params, {date: date || b.nextDate()}); assert.ok(r.ok, r.error); return r; };

test('money: rupees ⇄ paise without floating-point error', () => {
  assert.equal(rs('1,00,000'), 10000000);
  assert.equal(rs('₹ 20,000.5'), 2000050);
  assert.equal(rs(0.1) + rs(0.2), rs(0.3));
  assert.equal(AU.money.format(rs(131000)), '1,31,000');
  assert.equal(AU.money.format(rs(12345678.9), {sym: true}), '₹1,23,45,678.90');
  assert.equal(AU.money.format(-rs(500)), '−500');
  assert.equal(AU.money.pct(rs(10000), 1250), rs(1250));
  assert.equal(AU.money.mulDiv(1, 1, 2), 1); // half rounds up
  assert.throws(() => rs('12.345'));
  assert.throws(() => rs('abc'));
});

test('milestone 0: capital ₹1,00,000 then furniture ₹20,000 cash flows through every view', () => {
  const b = P.load(P.FIRST_FLOW);
  const k = b.books();
  assert.deepEqual(k.journal.map(j => j.lines.map(l => [l.acc, l.side, l.amt])), [
    [['cash', 'dr', rs(100000)], ['capital', 'cr', rs(100000)]],
    [['furniture', 'dr', rs(20000)], ['cash', 'cr', rs(20000)]],
  ]);
  assert.equal(k.journal[0].narration, 'Business started with cash');
  assert.equal(k.bal('cash'), rs(80000)); assert.equal(k.bal('furniture'), rs(20000)); assert.equal(k.bal('capital'), -rs(100000));
  assert.deepEqual(k.ledger.cash.postings.map(p => [p.particulars, p.amt]), [['To Capital A/c', rs(100000)], ['By Furniture A/c', rs(20000)]]);
  assert.deepEqual(k.ledger.furniture.postings.map(p => p.particulars), ['To Cash A/c']);
  assert.equal(k.tb.totalDr, rs(100000)); assert.ok(k.tb.agrees);
  assert.equal(k.equation.totalAssets, rs(100000)); assert.equal(k.equation.capital, rs(100000)); assert.ok(k.equation.balanced);
  assert.equal(k.kpis.cash, rs(80000)); assert.equal(k.kpis.totalAssets, rs(100000)); assert.equal(k.kpis.equity, rs(100000));
  assert.equal(k.kpis.fixedAssets, rs(20000)); assert.deepEqual(k.kpis.fixed.map(x => [x.acc, x.amt]), [['furniture', rs(20000)]]);
  // the furniture purchase changes the mix of assets, not the total
  const t = AU.trace.txn(b, b.txns[1].id);
  assert.equal(t.equation.before.totalAssets, t.equation.after.totalAssets);
  assert.deepEqual(t.lines.map(l => l.effect.text), ['Furniture increases (asset)', 'Cash decreases (asset)']);
  assert.deepEqual(t.lines.map(l => l.rule.cls), ['Real', 'Real']);
  // no goods yet → statements are ready (stock is nil) and show no profit
  assert.ok(k.statements.ready); assert.equal(k.statements.pl.np, 0); assert.ok(k.statements.bs.balanced);
});

test('ABC Traders demo: balances, trial balance and the books view of the equation', () => {
  const k = P.load(P.ABC_DEMO).books();
  assert.equal(k.bal('cash'), rs(36000)); assert.equal(k.bal('bank'), rs(40000));
  assert.equal(k.bal('p:kumar'), rs(3000)); assert.equal(k.bal('p:ravi'), -rs(10000));
  assert.equal(k.tb.totalDr, rs(131000)); assert.equal(k.tb.totalCr, rs(131000)); assert.ok(k.tb.agrees);
  const e = k.equation;
  assert.equal(e.totalAssets, rs(89000)); assert.equal(e.totalLiabilities, rs(10000)); assert.equal(e.capital, rs(100000));
  assert.equal(e.revenue, rs(21000)); assert.equal(e.expenses, rs(40000)); assert.equal(e.drawings, rs(2000)); assert.ok(e.balanced);
  assert.equal(k.kpis.receivables, rs(3000)); assert.equal(k.kpis.payables, rs(10000)); assert.equal(k.kpis.sales, rs(20000));
});

test('no misleading statements: sales without cost need a stock count first', () => {
  const b = P.load(P.ABC_DEMO), k = b.books();
  assert.equal(k.statements.ready, false);
  assert.match(k.statements.reason, /Count the closing stock/);
  assert.equal(k.kpis.netProfit, null);
  add(b, 'closingStock', {amount: rs(22000)});
  const s = b.books().statements;
  assert.ok(s.ready); assert.equal(s.stock.source, 'count');
  assert.equal(s.trading.gp, rs(7000)); assert.equal(s.pl.np, rs(3000)); assert.equal(s.closingCapital, rs(101000));
  assert.equal(s.bs.totalAssets, rs(111000)); assert.equal(s.bs.totalLiabilities, rs(111000)); assert.ok(s.bs.balanced);
  // a goods movement after the count makes the count stale
  add(b, 'buyGoods', {amount: rs(1000), mode: 'cash'});
  assert.equal(b.books().statements.ready, false);
});

test('closing stock from cost records when every sale carries its cost', () => {
  const list = P.ABC_DEMO.map(t => t.action === 'sellGoods' ? Object.assign({}, t, {params: Object.assign({}, t.params, {cost: rs(t.params.amount === rs(12000) ? 9000 : 6000)})}) : t);
  const s = P.load(list).books().statements;
  assert.ok(s.ready); assert.equal(s.stock.source, 'cost'); assert.equal(s.stock.value, rs(20000)); assert.equal(s.trading.gp, rs(5000));
});

test('every action produces a balanced entry with the right sides', () => {
  const b = fresh();
  add(b, 'capital', {amount: rs(200000), mode: 'cash'}, '2026-04-01');
  add(b, 'deposit', {amount: rs(100000)});
  add(b, 'takeLoan', {amount: rs(50000), mode: 'bank'});
  add(b, 'buyAsset', {asset: 'machinery', amount: rs(60000), mode: 'credit', party: 'Kapoor Machines Ltd'});
  add(b, 'buyGoods', {amount: rs(30000), mode: 'credit', party: 'Ravi'});
  add(b, 'purchaseReturn', {amount: rs(2000), party: 'Ravi'});
  add(b, 'sellGoods', {amount: rs(25000), mode: 'credit', party: 'Kumar', cost: rs(18000)});
  add(b, 'salesReturn', {amount: rs(1000), party: 'Kumar', cost: rs(700)});
  add(b, 'receiveFromDebtor', {party: 'Kumar', amount: rs(9800), discount: rs(200), mode: 'bank'});
  add(b, 'payCreditor', {party: 'Ravi', amount: rs(9500), discount: rs(500), mode: 'bank'});
  add(b, 'payExpense', {expense: 'wages', amount: rs(1500), mode: 'cash'});
  add(b, 'receiveIncome', {income: 'interestReceived', amount: rs(400), mode: 'bank'});
  add(b, 'payInterest', {amount: rs(500), mode: 'bank'});
  add(b, 'repayLoan', {amount: rs(10000), mode: 'bank'});
  add(b, 'withdraw', {amount: rs(5000)});
  add(b, 'drawGoods', {amount: rs(300)});
  add(b, 'drawCash', {amount: rs(1000), mode: 'cash'});
  const k = b.books();
  for (const j of k.journal) {
    const dr = j.lines.filter(l => l.side === 'dr').reduce((s, l) => s + l.amt, 0), cr = j.lines.filter(l => l.side === 'cr').reduce((s, l) => s + l.amt, 0);
    assert.equal(dr, cr, j.narration);
  }
  const sides = id => k.journal.find(j => j.action === id).lines.map(l => `${l.side}:${l.acc}`);
  assert.deepEqual(sides('purchaseReturn'), ['dr:p:ravi', 'cr:purchasesReturn']);
  assert.deepEqual(sides('receiveFromDebtor'), ['dr:bank', 'dr:discountAllowed', 'cr:p:kumar']);
  assert.deepEqual(sides('payCreditor'), ['dr:p:ravi', 'cr:bank', 'cr:discountReceived']);
  assert.deepEqual(sides('drawGoods'), ['dr:drawings', 'cr:purchases']);
  assert.deepEqual(sides('withdraw'), ['dr:cash', 'cr:bank']);
  assert.ok(k.tb.agrees); assert.ok(k.equation.balanced);
  // Kumar: 25,000 − 1,000 − 10,000 = 14,000 owed; Ravi: 30,000 − 2,000 − 10,000 = 18,000 owed to him
  assert.equal(k.bal('p:kumar'), rs(14000)); assert.equal(k.bal('p:ravi'), -rs(18000));
  assert.equal(AU.accounts.get('p:kapoor-machines-ltd').pk, 'artificial'); assert.equal(AU.accounts.get('p:ravi').pk, 'natural');
  // one-to-many posting: Kumar's account shows By Bank and By Discount Allowed separately
  assert.deepEqual(k.ledger['p:kumar'].postings.filter(p => p.side === 'cr').map(p => p.particulars), ['By Sales Return A/c', 'By Bank A/c', 'By Discount Allowed A/c']);
  // cost records: 30,000 − 2,000 − 18,000 + 700 − 300 = 10,400
  assert.equal(k.stock.value, rs(10400)); assert.equal(k.stock.source, 'cost');
  const s = k.statements; assert.ok(s.ready); assert.ok(s.bs.balanced);
  assert.ok(s.trading.dr.some(x => x.key === 'wages')); assert.ok(s.pl.dr.some(x => x.key === 'interestOnLoan'));
});

test('invalid transactions are refused with a reason', () => {
  const b = fresh();
  add(b, 'capital', {amount: rs(10000), mode: 'cash'}, '2026-04-01');
  const bad = [
    [['payExpense', {expense: 'rent', amount: rs(20000), mode: 'cash'}], /Cash in hand cannot go below zero/],
    [['payExpense', {expense: 'rent', amount: rs(100), mode: 'bank'}], /bank balance cannot go below zero/],
    [['buyGoods', {amount: 0, mode: 'cash'}], /more than zero/],
    [['buyGoods', {amount: rs(100), mode: 'credit'}], /name of the customer or supplier/],
    [['repayLoan', {amount: rs(100), mode: 'cash'}], /no bank loan/],
    [['payExpense', {expense: 'cash', amount: rs(100), mode: 'cash'}], /Choose an expense/],
  ];
  for (const [[a, p], rx] of bad) { const r = b.add(a, p); assert.equal(r.ok, false, a); assert.match(r.error, rx); }
  const r = b.add('buyGoods', {amount: rs(100), mode: 'cash'}, {date: '2026-03-01'}); assert.equal(r.ok, false); assert.match(r.error, /Dates must go forward/);
  assert.equal(b.txns.length, 1, 'refused transactions are not recorded');
  // warnings are allowed but explained
  const w = b.add('payCreditor', {party: 'Ravi', amount: rs(500), mode: 'cash'}); assert.ok(w.ok); assert.match(w.warnings[0], /advance paid/);
});

test('time travel, undo/redo, edit and what-if branches', () => {
  const b = P.load(P.ABC_DEMO);
  assert.equal(b.books(1).bal('cash'), rs(100000));
  assert.equal(b.books(5).equation.totalLiabilities, rs(15000));
  assert.equal(b.books(0).tb.rows.length, 0);
  b.undo(); b.undo(); assert.equal(b.cursor, 11); assert.equal(b.books().bal('cash'), rs(37000)); // before commission and drawings
  b.redo(); assert.equal(b.books().bal('cash'), rs(38000));
  add(b, 'payExpense', {expense: 'electricity', amount: rs(500), mode: 'cash'});
  assert.equal(b.txns.length, 13, 'a new transaction after undo drops the undone one');
  assert.equal(b.canRedo, false);
  // editing an early transaction replays the rest; an impossible edit is refused
  const rent = b.txns.find(t => t.params.expense === 'rent');
  assert.ok(b.edit(rent.id, Object.assign({}, rent.params, {amount: rs(2500)})).ok);
  assert.equal(b.books().bal('cash'), rs(37000));
  const cap = b.txns[0];
  const r = b.edit(cap.id, Object.assign({}, cap.params, {amount: rs(40000)}));
  assert.equal(r.ok, false); assert.match(r.error, /makes transaction \d+ impossible/);
  // what-if: a fork changes nothing in the real business
  const w = b.fork();
  const wr = w.add('takeLoan', {amount: rs(50000), mode: 'bank'}); assert.ok(wr.ok);
  assert.equal(w.books().bal('bank'), rs(90000)); assert.equal(b.books().bal('bank'), rs(40000));
  // saved and loaded again gives the same books
  const again = AU.Business.fromJSON(JSON.parse(JSON.stringify(b.toJSON())));
  assert.equal(again.books().tb.totalDr, b.books().tb.totalDr);
});

test('position figures cover every asset: cash + bank + stock + debtors + fixed assets = total assets', () => {
  let n = 0;
  for (const topic of AU.gen.TOPICS.map(t => t.id || t)) for (const level of ['E', 'M', 'H']) for (let seed = 1; seed <= 6; seed++) {
    const b = AU.gen.make({topic, level, seed}).business;
    for (let i = 1; i <= b.txns.length; i++) {
      const q = b.books(i).kpis; if (!q.stockReady || q.bank < 0) continue;
      assert.equal(q.cash + q.bank + q.stock + q.receivables + q.fixedAssets, q.totalAssets, `${topic} ${level} ${seed} after ${i}`);
      assert.equal(q.totalAssets, q.totalLiabilities + q.equity); n += 1;
    }
  }
  assert.ok(n > 1000, `${n} positions checked`);
  // depreciation lowers the fixed assets (it is credited to the asset)
  const b = fresh(); add(b, 'capital', {amount: rs(100000)}); add(b, 'buyAsset', {asset: 'computers', amount: rs(21000), mode: 'cash'});
  add(b, 'chargeDepreciation', {asset: 'computers', amount: rs(2100)});
  assert.equal(b.books().kpis.fixedAssets, rs(18900));
});

test('stock view of the equation: buying goods on credit is not a loss', () => {
  const b = fresh();
  add(b, 'capital', {amount: rs(100000), mode: 'cash'}, '2026-04-01');
  add(b, 'buyGoods', {amount: rs(15000), mode: 'credit', party: 'Ravi'});
  const t = AU.trace.txn(b, b.txns[1].id), s = t.equationStock;
  assert.ok(s, 'cost of goods on hand is known');
  assert.equal(s.after.totalAssets - s.before.totalAssets, rs(15000)); // stock +15,000
  assert.equal(s.after.totalLiabilities - s.before.totalLiabilities, rs(15000)); // Ravi +15,000
  assert.equal(s.after.equity, s.before.equity); // owner's equity unchanged
  // books view would show equity −15,000 (purchases waiting on the expense side) — both balance
  assert.equal(t.equation.after.equity - t.equation.before.equity, -rs(15000));
  assert.ok(s.after.balanced && t.equation.after.balanced);
  // selling goods costing 9,000 for 12,000: profit 3,000 appears in equity
  add(b, 'sellGoods', {amount: rs(12000), mode: 'cash', cost: rs(9000)});
  const u = AU.trace.txn(b, b.txns[2].id).equationStock;
  assert.equal(u.after.equity - u.before.equity, rs(3000)); assert.equal(u.after.stock, rs(6000));
  // without a cost the stock view is not available
  add(b, 'sellGoods', {amount: rs(1000), mode: 'cash'});
  assert.equal(AU.trace.txn(b, b.txns[3].id).equationStock, null);
});

test('series: the business after each transaction, for timelines', () => {
  const b = P.load(P.ABC_DEMO), s = b.series();
  assert.equal(s.length, 14);
  assert.deepEqual(s.slice(0, 4).map(x => [x.cash, x.bank]), [[0, 0], [rs(100000), 0], [rs(60000), rs(40000)], [rs(50000), rs(40000)]]);
  assert.equal(s[13].liquid, rs(76000)); assert.equal(s[13].receivables, rs(3000)); assert.equal(s[13].payables, rs(10000));
  assert.equal(s[5].payables, rs(15000)); assert.equal(s[9].payables, rs(10000));
  b.undo(); assert.equal(b.series().length, 13, 'follows the cursor');
});

test('drill-down: from a statement figure back to the original transactions, and forward from a transaction', () => {
  const b = P.load(P.ABC_DEMO); add(b, 'closingStock', {amount: rs(22000)});
  const k = b.books(), s = k.statements;
  const debtors = s.bs.assets.find(x => x.key === 'debtors');
  const d = AU.trace.drill(k, debtors.src);
  assert.deepEqual(d.txns.map(t => t.action), ['sellGoods', 'receiveFromDebtor']);
  const rent = s.pl.dr.find(x => x.key === 'rent');
  assert.deepEqual(AU.trace.drill(k, rent.src).txns.map(t => t.params.amount), [rs(2000)]);
  const stockLine = s.bs.assets.find(x => x.key === 'closingStock');
  assert.deepEqual(AU.trace.drill(k, stockLine.src).txns.map(t => t.action), ['closingStock']);
  const sale = b.txns.find(t => t.action === 'sellGoods' && t.params.mode === 'credit');
  const tr = AU.trace.txn(b, sale.id);
  assert.deepEqual(tr.statementLines.map(x => `${x.where}:${x.key}`).sort(), ['Balance Sheet:debtors', 'Trading A/c:sales']);
  assert.deepEqual(tr.lines.map(l => l.effect.text), ['Kumar owes us more (debtor increases)', 'Sales increases (income)']);
  assert.deepEqual(tr.lines.map(l => l.rule.cls), ['Personal (natural)', 'Real (goods)']);
});

/* Milestone 2 — figures from tests/expected_m2.py */
test('equation simulator story: stock view after each step (expected_m2.py)', () => {
  const b = fresh(), got = [];
  for (const s of P.EQ_STORY) { add(b, s.action, s.params); const e = b.books().equationStock; assert.ok(e, 'stock view available'); assert.ok(e.balanced); got.push([e.totalAssets, e.totalLiabilities, e.equity].map(v => v / 100)); }
  assert.deepEqual(got, [[100000, 0, 100000], [100000, 0, 100000], [100000, 0, 100000], [115000, 15000, 100000], [140000, 40000, 100000], [135000, 40000, 95000], [138000, 40000, 98000], [136000, 40000, 96000]]);
  const e = b.books().equationStock;
  assert.deepEqual(Object.fromEntries(e.assets.map(x => [x.acc, x.amt / 100])), {furniture: 20000, bank: 25000, cash: 46000, '@stock': 45000});
  assert.deepEqual([e.capital, e.profit, e.drawings].map(v => v / 100), [100000, -2000, 2000]);
  // a sale with its cost keeps the stock known: goods costing 10,000 sold for 14,000 → equity +4,000
  const before = e.equity; add(b, 'sellGoods', {amount: rs(14000), mode: 'cash', cost: rs(10000)});
  const e2 = b.books().equationStock; assert.equal((e2.equity - before) / 100, 4000); assert.equal(e2.stock / 100, 35000);
  for (const t of P.EQ_TRY) assert.ok(AU.actions.get(t.action));
});

test('debit & credit lab: 20 entries and traditional classes (expected_m2.py)', () => {
  const X = {q01: 'cash dr 100000 · capital cr 100000', q02: 'bank dr 40000 · cash cr 40000', q03: 'furniture dr 10000 · cash cr 10000', q04: 'machinery dr 25000 · bank cr 25000',
    q05: 'purchases dr 8000 · cash cr 8000', q06: 'cash dr 12000 · sales cr 12000', q07: 'rent dr 3000 · cash cr 3000', q08: 'salary dr 5000 · bank cr 5000',
    q09: 'cash dr 1500 · commission cr 1500', q10: 'bank dr 50000 · bankLoan cr 50000', q11: 'purchases dr 15000 · p:ravi cr 15000', q12: 'p:kumar dr 9000 · sales cr 9000',
    q13: 'p:ravi dr 10000 · cash cr 10000', q14: 'bank dr 4000 · p:kumar cr 4000', q15: 'furniture dr 6000 · p:modern-furniture-co cr 6000', q16: 'drawings dr 2000 · cash cr 2000',
    q17: 'drawings dr 1000 · purchases cr 1000', q18: 'p:ravi dr 2000 · purchasesReturn cr 2000', q19: 'salesReturn dr 1000 · p:kumar cr 1000',
    q20: 'p:ravi dr 5000 · cash cr 4900 · discountReceived cr 100'};
  const PERSONAL = new Set(['bank', 'capital', 'drawings', 'bankLoan', 'p:ravi', 'p:kumar', 'p:modern-furniture-co']), NOMINAL = new Set(['rent', 'salary', 'commission', 'discountReceived']);
  assert.equal(P.DRCR.length, 20);
  for (const q of P.DRCR) {
    const {biz, r} = P.drcrRun(q); assert.ok(r.ok, q.id + ' ' + r.error);
    const je = biz.books().journal.find(j => j.txnId === r.txn.id);
    assert.equal(je.lines.map(l => `${l.acc} ${l.side} ${l.amt / 100}`).join(' · '), X[q.id], q.id);
    for (const l of je.lines) assert.equal(AU.accounts.get(l.acc).trad, PERSONAL.has(l.acc) ? 'personal' : NOMINAL.has(l.acc) ? 'nominal' : 'real', `${q.id} ${l.acc}`);
    assert.ok(je.lines.every(l => P.DRCR_ACCOUNTS.includes(l.acc) || P.DRCR_ACCOUNTS.includes('@' + AU.accounts.get(l.acc).name)), q.id + ' accounts on offer');
  }
});

/* Milestone 3 — figures from tests/expected_m3.py */
test('trial balance lab: ten error cases (expected_m3.py)', () => {
  const X = {c01: ['wrongSide', 129000, 133000, [10]], c02: ['omitAll', 130000, 130000, [12]], c03: ['none', 131000, 131000, []], c04: ['wrongAmt', 128300, 131000, [11]],
    c05: ['wrongAcc', 136000, 136000, [9]], c06: ['omitPost', 136000, 131000, [8]], c07: ['principle', 131000, 131000, [3]], c08: ['tbAmt', 158000, 131000, []],
    c09: ['reverse', 133000, 133000, [10]], c10: ['compensating', 132000, 132000, [4, 6]]};
  const k = P.load(P.ABC_DEMO).books();
  assert.equal(P.TB_CASES.length, 10);
  for (const c of P.TB_CASES) {
    const r = AU.errors.apply(k, c.err), [type, dr, cr, wrong] = X[c.id];
    assert.deepEqual([r.type, r.tb.totalDr / 100, r.tb.totalCr / 100, r.txnsWrong], [type, dr, cr, wrong], c.id);
    assert.equal(r.tb.agrees, r.info.agrees, `${c.id}: the type's "agrees" flag matches the figures`);
  }
  // the correct books are untouched
  assert.equal(k.tb.totalDr / 100, 131000);
  // wrong account: Kumar receives the posting meant for Ravi, marked as wrong
  const w = AU.errors.apply(k, P.TB_CASES[4].err);
  assert.deepEqual([w.ledger['p:kumar'].bal, w.ledger['p:ravi'].bal].map(v => v / 100), [8000, -15000]);
  assert.ok(w.ledger['p:kumar'].postings.some(p => p.wrong && p.particulars === 'To Cash A/c'));
  // the posting rule matches books.js exactly when there is no error
  const n = AU.errors.apply(k, {type: 'none'});
  for (const a of k.accounts) assert.deepEqual(n.ledger[a.acc].postings.map(p => [p.side, p.amt, p.particulars, p.txnId]), a.postings.map(p => [p.side, p.amt, p.particulars, p.txnId]), a.acc);
});

test('journal & ledger: cash account from after transaction 5 (expected_m3.py)', () => {
  const b = P.load(P.ABC_DEMO), k = b.books(), cash = k.ledger.cash;
  assert.deepEqual([cash.dr, cash.cr, cash.bal].map(v => v / 100), [118000, 82000, 36000]);
  const open = b.books(5).bal('cash'), later = cash.postings.filter(p => p.index >= 5);
  const dr = later.filter(p => p.side === 'dr').reduce((s, p) => s + p.amt, 0), cr = later.filter(p => p.side === 'cr').reduce((s, p) => s + p.amt, 0);
  assert.deepEqual([open, dr, cr, open + dr - cr].map(v => v / 100), [30000, 18000, 12000, 36000]);
});

/* Milestone 4 — figures from tests/expected_m4.py */
test('statements studio: trading, P&L, grouped balance sheet, margins (expected_m4.py)', () => {
  const R = v => v / 100;
  const pick = s => ({purchases_net: R(s.trading.dr.find(x => x.key === 'purchases').amt), direct: R(s.trading.directExp), net_sales: R(s.trading.netSales), gp: R(s.trading.gp),
    trading_total: R(s.trading.cr.reduce((t, x) => t + x.amt, 0) + Math.max(-s.trading.gp, 0)), np: R(s.pl.np), pl_total: R(s.pl.cr.reduce((t, x) => t + x.amt, 0) + Math.max(-s.pl.np, 0)),
    capital: R(s.closingCapital), ncl: R(s.bs.groups.ncl), cl: R(s.bs.groups.cl), nca: R(s.bs.groups.nca), ca: R(s.bs.groups.ca), bs_a: R(s.bs.totalAssets),
    cogs: R(s.trading.cogs), gp_pct: s.ratios.gpPct, np_pct: s.ratios.npPct});
  const abc = P.load(P.ABC_DEMO); add(abc, 'closingStock', {amount: rs(22000)});
  const a = abc.books().statements; assert.ok(a.ready && a.bs.balanced);
  assert.deepEqual(pick(a), {purchases_net: 35000, direct: 0, net_sales: 20000, gp: 7000, trading_total: 42000, np: 3000, pl_total: 8000, capital: 101000,
    ncl: 0, cl: 10000, nca: 10000, ca: 101000, bs_a: 111000, cogs: 13000, gp_pct: 35, np_pct: 15});
  const full = P.load(P.STUDIO_DEMO), s = full.books().statements; assert.ok(s.ready && s.bs.balanced);
  assert.deepEqual(pick(s), {purchases_net: 75000, direct: 4000, net_sales: 78000, gp: 24000, trading_total: 103000, np: 15000, pl_total: 25500, capital: 212000,
    ncl: 50000, cl: 55000, nca: 40000, ca: 277000, bs_a: 317000, cogs: 54000, gp_pct: 30.77, np_pct: 19.23});
  // every Trading line the brief asks for, with returns shown inside
  assert.deepEqual(s.trading.dr.map(x => x.key), ['purchases', 'wages', 'carriageInwards']);
  assert.deepEqual(s.trading.dr[0].inner.map(([l, v]) => [l, R(v)]), [['Purchases', 80000], ['Less: Purchases Return', 5000]]);
  assert.deepEqual(s.trading.cr[0].inner.map(([l, v]) => [l, R(v)]), [['Sales', 80000], ['Less: Sales Return', 2000]]);
  assert.deepEqual(s.pl.dr.map(x => x.key), ['rent', 'salary', 'interestOnLoan']);
  assert.deepEqual(s.bs.liabilities.map(x => `${x.grp}:${x.key}`), ['capital:capital', 'ncl:bankLoan', 'cl:creditors']);
  assert.deepEqual(s.bs.assets.map(x => `${x.grp}:${x.key}`), ['nca:machinery', 'ca:closingStock', 'ca:debtors', 'ca:bank', 'ca:cash']);
  assert.deepEqual([s.period.from, s.period.to], ['2026-04-01', '2026-04-30']);
});

/* Milestone 5 — the demo generator; independent recomputation of a sample in tests/expected_m5.py */
test('demo generator: every topic and level gives valid, balanced, reproducible demos that cover the topic', () => {
  const G = AU.gen;
  const KEY = {equation: ['Credit purchase', 'Indirect expense'], drcr: ['Credit purchase', 'Indirect expense', 'Other income'], journal: ['Credit purchase', 'Contra entry', 'Indirect expense'],
    credit: ['Credit purchase', 'Credit sale', 'Purchase return (debit note)'], cashbank: ['Contra entry', 'Indirect expense'], ledger: ['Credit purchase', 'Credit sale', 'Payment to a creditor'],
    tb: ['Credit purchase', 'Credit sale', 'Indirect expense'], final: ['Credit purchase', 'Direct expense', 'Indirect expense', 'Closing stock'], mixed: ['Credit purchase', 'Credit sale', 'Indirect expense', 'Closing stock']};
  const MORE = {M: {credit: ['Sales return (credit note)', 'Discount received'], journal: ['Discount received', 'Drawings in goods'], final: ['Purchase return (debit note)', 'Other income']},
    H: {credit: ['Sales return (credit note)', 'Discount received', 'Discount allowed'], journal: ['Discount received', 'Discount allowed', 'Drawings in goods', 'Interest on loan'], final: ['Sales return (credit note)', 'Interest on loan', 'Drawings in goods']}};
  for (const t of G.TOPICS) for (const lv of ['E', 'M', 'H']) for (let seed = 1; seed <= 30; seed++) {
    const d = G.make({topic: t.id, level: lv, seed}), k = d.business.books(), id = d.id, [lo, hi] = G.LEVELS[lv].n;
    assert.ok(k.tb.agrees && k.equation.balanced, id + ' balanced');
    assert.ok(d.txns.length >= lo && d.txns.length <= hi + 4, `${id}: ${d.txns.length} transactions`);
    for (const c of [...KEY[t.id], ...((MORE[lv] || {})[t.id] || [])]) assert.ok(d.concepts.includes(c), `${id} covers ${c}`);
    if (t.endStock) assert.ok(k.statements.ready && k.statements.bs.balanced, id + ' statements');
    if (t.withCost) assert.ok(k.equationStock && k.equationStock.balanced, id + ' stock view');
    let low = 0; for (let i = 1; i <= d.txns.length; i++) { const b = d.business.books(i); low = Math.min(low, b.bal('cash'), b.bal('bank')); }
    assert.equal(low, 0, id + ' cash and bank never below zero');
    if (seed <= 3) assert.equal(JSON.stringify(G.make({topic: t.id, level: lv, seed}).txns), JSON.stringify(d.txns), id + ' reproducible');
  }
  // the same demo number on another topic is a different demo
  assert.notEqual(JSON.stringify(G.make({topic: 'credit', level: 'M', seed: 5}).txns), JSON.stringify(G.make({topic: 'ledger', level: 'M', seed: 5}).txns));
});

test('demo generator: "next" keeps making valid transactions; pre-filled values are accepted by the engine', () => {
  const G = AU.gen;
  for (const topic of ['credit', 'mixed', 'cashbank']) {
    const d = G.make({topic, level: 'E', seed: 11}), b = d.business;
    for (let i = 0; i < 25; i++) { const x = G.extend(b, d.spec); assert.ok(x, `${topic}: something fits at step ${i}`); const r = b.add(x.action, x.params, {date: x.date}); assert.ok(r.ok, r.error); }
    assert.ok(b.books().tb.agrees);
  }
  const full = P.load(P.STUDIO_DEMO), k = full.books();
  const presets = [['capital', {}], ['buyGoods', {}], ['sellGoods', {}], ['purchaseReturn', {}], ['salesReturn', {}], ['buyAsset', {asset: 'furniture'}], ['buyAsset', {asset: 'machinery'}],
    ['payExpense', {expense: 'rent'}], ['payExpense', {expense: 'salary'}], ['receiveIncome', {}], ['receiveIncome', {income: 'commission'}], ['payCreditor', {}], ['receiveFromDebtor', {}],
    ['takeLoan', {}], ['repayLoan', {}], ['payInterest', {}], ['drawCash', {}], ['drawGoods', {}], ['deposit', {}], ['withdraw', {}], ['closingStock', {}]];
  for (const [a, p] of presets) {
    const v = Object.assign({}, G.suggest(a, p, k), p), A = AU.actions.get(a), params = Object.assign({}, p);
    for (const f of A.fields) { if (f.key in p || (f.when && !f.when(v)) || v[f.key] == null) continue; params[f.key] = f.kind === 'amount' ? rs(v[f.key]) : v[f.key]; }
    if (A.fields.some(f => f.kind === 'choice' && params[f.key] == null)) params[A.fields.find(f => f.kind === 'choice').key] = (typeof A.fields.find(f => f.kind === 'choice').options === 'function' ? A.fields.find(f => f.kind === 'choice').options() : A.fields.find(f => f.kind === 'choice').options)[0][0];
    const r = full.preview(a, params); assert.ok(r.ok, `${a}: ${r.error}`);
  }
  // pay a supplier: the default is a real creditor and the full amount owed
  const pc = G.suggest('payCreditor', {}, k); assert.deepEqual([pc.party, pc.amount], ['Ravi', '55000']);
});

test('trial balance lab: endless cases fit their kind and are reproducible', () => {
  const G = AU.gen, seen = new Set();
  for (const lv of ['E', 'M', 'H']) for (let s = 1; s <= 120; s++) {
    const c = G.tbCase(lv, s); assert.ok(c, `${lv}${s} made`);
    assert.equal(c.r.tb.agrees, AU.errors.TYPES[c.err.type].agrees, `${c.id} ${c.err.type}`);
    if (!['none', 'tbAmt'].includes(c.err.type)) assert.ok(c.r.txnsWrong.length, c.id + ' names a transaction');
    seen.add(c.err.type);
    if (s <= 3) assert.equal(JSON.stringify(G.tbCase(lv, s).err), JSON.stringify(c.err));
  }
  assert.deepEqual([...seen].sort(), ['compensating', 'journalAmt', 'none', 'omitAll', 'omitPost', 'principle', 'reverse', 'tbAmt', 'wrongAcc', 'wrongAmt', 'wrongSide']);
});

/* Milestone 6 — rectification of errors (figures recomputed independently in tests/expected_m6.py) */
test('rectification: classic sets — entries, Suspense, profit; the checker accepts any correct form', () => {
  const RX = AU.rectify, L = l => `${l.acc} ${l.side} ${l.amt / 100}`;
  const [A0, B0] = P.RECT_CASES, A = AU.gen.rectBuild(P.rectBooks(A0.books), A0.errs, A0.stage), B = AU.gen.rectBuild(P.rectBooks(B0.books), B0.errs, B0.stage);
  assert.ok(A.proved && B.proved);
  assert.deepEqual(A.sols.map(s => s.lines.map(L).join(' / ')), ['rent dr 4000', 'p:kumar cr 5000', 'furniture dr 10000 / purchases cr 10000', 'p:ravi dr 5000 / p:kumar cr 5000']);
  assert.deepEqual(A.sols.map(s => [s.kind, s.sided, s.note]), [['commission', 'one', true], ['omission', 'one', true], ['principle', 'two', false], ['commission', 'two', false]]);
  assert.deepEqual([A.wrong.tb.totalDr, A.wrong.tb.totalCr, A.npBooks, A.npCorrect].map(v => v / 100), [139000, 138000, -3000, 3000]);
  assert.deepEqual(B.sols.map(s => s.lines.map(L).join(' / ')), ['salary dr 5400 / suspense cr 5400', 'p:kumar dr 30000 / suspense cr 30000', 'wages dr 6000 / suspense cr 6000',
    'rent dr 3600 / cash cr 3600', 'machinery dr 40000 / purchases cr 40000', 'cash dr 3000 / commission cr 3000']);
  assert.deepEqual(B.sols.map(s => s.profit / 100), [-5400, 0, -6000, -3600, 40000, 3000]);
  assert.deepEqual([B.wrong.tb.totalDr, B.wrong.tb.totalCr, B.npBooks, B.npCorrect].map(v => v / 100), [353600, 395000, -13000, 15000]);
  assert.equal(B.fixed.suspense, 0);
  // the checker judges by net effect: either order of lines, and a compensating pair as one entry or through Suspense
  const R = (acc, side, amt) => ({acc, side, amt: rs(amt)});
  assert.ok(RX.check(B.base, B.errs[0], 2, [R('suspense', 'cr', 5400), R('salary', 'dr', 5400)]).ok);
  assert.ok(!RX.check(B.base, B.errs[0], 2, [R('salary', 'dr', 5400)]).ok, 'after the TB a one-sided error needs Suspense');
  assert.ok(!RX.check(B.base, B.errs[0], 2, [R('salary', 'dr', 6000), R('suspense', 'cr', 6000)]).ok, 'wrong amount');
  assert.ok(RX.check(A.base, A.errs[0], 1, [R('rent', 'dr', 4000)]).ok, 'before the TB: a note');
  assert.ok(!RX.check(A.base, A.errs[0], 1, [R('rent', 'dr', 4000), R('suspense', 'cr', 4000)]).ok, 'no Suspense before the TB');
  assert.ok(!RX.check(A.base, A.errs[2], 1, [R('furniture', 'dr', 10000)]).ok, 'a two-sided error needs both sides');
  const comp = {type: 'compensating', parts: [{type: 'wrongAmt', txn: 4, acc: 'purchases', amt: rs(21000)}, {type: 'wrongAmt', txn: 6, acc: 'sales', amt: rs(13000)}]}, kb = P.rectBooks('abc');
  assert.ok(RX.check(kb, comp, 2, [R('sales', 'dr', 1000), R('purchases', 'cr', 1000)]).ok, 'one combined entry');
  assert.ok(RX.check(kb, comp, 2, [R('suspense', 'dr', 1000), R('purchases', 'cr', 1000), R('sales', 'dr', 1000), R('suspense', 'cr', 1000)]).ok, 'two entries through Suspense');
  assert.equal(RX.describe(kb, comp), 'Purchases A/c was over-debited by ₹1,000 (transaction 4) and Sales A/c was over-credited by ₹1,000 (transaction 6).');
});

test('rectification: endless sets are proved, varied and reproducible', () => {
  const kinds = new Set();
  for (const lv of ['E', 'M', 'H']) for (let s = 1; s <= 60; s++) {
    const c = AU.gen.rectCase(lv, s); assert.ok(c && c.proved, `${lv}${s}`);
    assert.equal(c.errs.length, {E: 3, M: 5, H: 7}[lv]);
    if (c.stage === 2) { assert.ok(!c.wrong.tb.agrees, c.id + ' has a difference'); assert.ok(c.sols.filter(x => x.sided === 'one').length >= 2, c.id + ' one-sided errors'); }
    const used = c.errs.flatMap(e => (e.parts || [e]).map(x => x.txn)); assert.equal(new Set(used).size, used.length, c.id + ' different transactions');
    c.errs.forEach(e => kinds.add(e.type));
    for (const [i, e] of c.errs.entries()) assert.ok(AU.rectify.check(c.base, e, c.stage, c.sols[i].lines).ok, `${c.id} (${i + 1}) its own solution passes`);
    if (s <= 2) assert.equal(JSON.stringify(AU.gen.rectCase(lv, s).errs), JSON.stringify(c.errs));
  }
  assert.deepEqual([...kinds].sort(), ['compensating', 'journalAmt', 'omitAll', 'omitPost', 'principle', 'reverse', 'wrongAcc', 'wrongAmt', 'wrongSide']);
});

/* Milestone 6b — depreciation (independent recomputation in tests/expected_m6b.py) */
test('depreciation: the notes illustrations — schedules, journal and ledger accounts', () => {
  const R = v => v / 100, solve = c => AU.dep.solve(AU.gen.depSpec(c)), [i4, i5, i6, i7] = P.DEP_CASES.map(solve);
  assert.deepEqual(i4.years.map(y => R(y.dep)), [12500, 25000, 25000]);
  assert.equal(R(i4.ledgers['Machinery A/c'].closing), 187500);
  assert.deepEqual(i5.years.map(y => R(y.dep)), [76000, 76800, 47240]);
  assert.deepEqual(i5.years[2].sales.map(s => [s.id, R(s.bookValue), R(s.result)]), [['A', 172800, -22800]]);
  // Machinery A/c 2025-26 as printed: debit 3,07,200 b/d + 1,00,000; credits 19,200 dep, 1,50,000 bank, 22,800 P&L, 28,040 dep, 1,87,160 c/d
  const b5 = i5.ledgers['Machinery A/c'].blocks[2];
  assert.deepEqual(b5.cr.map(x => [x.particulars, R(x.amt)]), [['By Depreciation A/c', 19200], ['By Bank A/c', 150000], ['By Profit and Loss A/c', 22800], ['By Depreciation A/c', 28040], ['By Balance c/d', 187160]]);
  assert.equal(R(b5.total), 407200);
  assert.deepEqual([i6.years.map(y => R(y.dep)), R(i6.ledgers['Machinery A/c'].closing), R(-i6.ledgers['Provision for Depreciation A/c'].closing)], [[32000, 32000, 30500], 350000, 67500]);
  const j6 = i6.years[2].entries;   // journal of 2025-26: 8 entries, 4,51,000 each side
  assert.equal(j6.length, 8);
  assert.equal(R(j6.reduce((t, e) => t + e.lines.filter(l => l.side === 'dr').reduce((u, l) => u + l.amt, 0), 0)), 451000);
  assert.deepEqual(i6.ledgers['Machinery Disposal A/c'].blocks[2].cr.map(x => [x.particulars, R(x.amt)]), [['By Provision for Depreciation A/c', 27000], ['By Bank A/c', 85000], ['By Profit and Loss A/c', 8000]]);
  assert.deepEqual([i7.years.map(y => R(y.dep)), i7.years[1].sales.map(s => R(s.result)), R(-i7.ledgers['Provision for Depreciation A/c'].closing)], [[120000, 124000, 92000], [9000], 272000]);
  // months: bought on the 1st counts that month; sold on the last day counts it; sold on the 1st does not
  assert.equal(AU.dep.months(AU.dep.boundary('2025-10-01', 'from'), AU.dep.boundary('2026-03-31', 'to')), 6);
  assert.equal(AU.dep.months(AU.dep.boundary('2025-04-01', 'from'), AU.dep.boundary('2025-07-01', 'to')), 3);
});

test('depreciation: in the running business (charge depreciation, sell an old asset) and endless problems', () => {
  const b = fresh(); add(b, 'capital', {amount: rs(200000), mode: 'cash'}); add(b, 'buyAsset', {asset: 'machinery', amount: rs(100000), mode: 'cash'});
  add(b, 'buyGoods', {amount: rs(50000), mode: 'cash'}); add(b, 'sellGoods', {amount: rs(60000), mode: 'cash'});
  add(b, 'chargeDepreciation', {asset: 'machinery', amount: rs(10000)});
  assert.ok(!b.preview('chargeDepreciation', {asset: 'machinery', amount: rs(95000)}).ok, 'cannot depreciate below zero');
  add(b, 'sellAsset', {asset: 'machinery', amount: rs(40000), bookValue: rs(45000), mode: 'cash'});
  add(b, 'closingStock', {amount: rs(10000)});
  const k = b.books(), s = k.statements;
  assert.deepEqual([R2(k.bal('machinery')), R2(k.bal('depreciation')), R2(k.bal('lossOnSale'))], [45000, 10000, 5000]);
  assert.deepEqual(s.pl.dr.map(x => [x.key, R2(x.amt)]), [['depreciation', 10000], ['lossOnSale', 5000]]);
  assert.equal(R2(s.pl.np), 60000 + 10000 - 50000 - 15000);   // GP 20,000 − depreciation 10,000 − loss 5,000
  assert.ok(k.tb.agrees && s.bs.balanced);
  assert.ok(!AU.accounts.expenseChoice().some(([id]) => id === 'depreciation'), 'depreciation is not "paid"');
  for (const lv of ['E', 'M', 'H']) for (let seed = 1; seed <= 60; seed++) {
    const c = AU.gen.depCase(lv, seed); assert.ok(c, lv + seed);
    const r = AU.dep.solve(AU.gen.depSpec(c));
    assert.ok(r.years.every(y => y.dep % 100 === 0 && y.sales.every(x => x.result % 100 === 0)), c.id + ' whole rupees');
    if (lv === 'H') assert.equal(r.years.flatMap(y => y.sales).length, 1, c.id + ' has a sale');
    if (c.recording === 'provision') assert.equal(r.years[r.years.length - 1].bookValue, r.ledgers[r.names.A].closing + r.ledgers[r.names.PROV].closing, c.id + ' asset at cost − provision = book value');
    else assert.equal(r.years[r.years.length - 1].bookValue, r.ledgers[r.names.A].closing, c.id + ' asset account shows the book value');
    if (seed <= 2) assert.equal(JSON.stringify(AU.gen.depCase(lv, seed)), JSON.stringify(c));
  }
});
test('provisions: bad debts in the running business, the provision for doubtful debts, reserves and endless problems', () => {
  const b = fresh(); add(b, 'capital', {amount: rs(100000), mode: 'cash'}); add(b, 'buyGoods', {amount: rs(40000), mode: 'cash'});
  add(b, 'sellGoods', {amount: rs(30000), mode: 'credit', party: 'Kumar'});
  assert.ok(!b.preview('writeOffBadDebt', {party: 'Kumar', amount: rs(31000)}).ok, 'cannot write off more than is owed');
  assert.ok(!b.preview('writeOffBadDebt', {party: 'Nobody', amount: rs(100)}).ok, 'no debt, nothing to write off');
  add(b, 'writeOffBadDebt', {party: 'Kumar', amount: rs(2000)}); add(b, 'recoverBadDebt', {amount: rs(500), mode: 'cash'});
  const k = b.books();
  assert.deepEqual([R2(k.bal('p:kumar')), R2(k.bal('badDebts')), R2(k.bal('badDebtsRecovered')), R2(k.bal('cash'))], [28000, 2000, -500, 60500]);
  assert.ok(k.tb.agrees);
  assert.ok(!AU.accounts.expenseChoice().some(([id]) => id === 'badDebts'), 'bad debts are not "paid"');
  // the notes: Illustrations 1 and 2, 3 (secret reserve) and 4 (reserves)
  const [p1, p2, p3, p4, p5, p6] = P.PR_CASES.map(c => AU.prov.solveCase(c));
  assert.deepEqual([p1.years[0].newPdd, p1.years[0].charge, p1.years[0].bs.net].map(R2), [10000, 9000, 190000]);
  assert.deepEqual(p1.ledgers[p1.names.PDD].blocks[0].cr.map(x => [x.particulars, R2(x.amt)]), [['By Balance b/d', 6000], ['By Profit and Loss A/c', 9000]]);
  assert.equal(R2(p2.years[0].charge), -3000); assert.equal(p2.years[0].pl.side, 'cr');
  assert.deepEqual(p2.ledgers[p2.names.PDD].blocks[0].dr.map(x => R2(x.amt)), [5000, 3000, 10000]);
  assert.equal(R2(p3.years[0].charge), 13000);
  assert.deepEqual(p4.years.map(y => R2(y.charge)), [6400, 13100, -1600]);
  assert.equal(p4.ledgers[p4.names.BD].closing, 0, 'bad debts account is closed every year');
  assert.equal(R2(p5.total), 85000); assert.deepEqual([R2(p6.left), p6.entries.length], [245000, 3]);
  assert.throws(() => AU.prov.reserves({y: 2025, profit: -rs(1000), transfers: []}), /appropriation/);
  for (const t of ['pdd', 'secret', 'reserve']) for (const lv of ['E', 'M', 'H']) for (let seed = 1; seed <= 40; seed++) {
    const c = AU.gen.provCase(t, lv, seed); assert.ok(c, t + lv + seed);
    const r = AU.prov.solveCase(c);
    if (t === 'pdd') { assert.equal(r.years.length, lv === 'H' ? 3 : 1); assert.ok(r.years.every(y => y.charge !== 0 && y.newPdd % 100 === 0), c.id);
      if (lv === 'E') assert.ok(r.years[0].charge > 0, c.id + ' easy: a charge'); }
    if (t === 'secret') assert.equal(r.rows.length >= (lv === 'E' ? 2 : lv === 'M' ? 3 : 4), true);
    if (t === 'reserve') assert.ok(r.left > 0 && r.rows.length === (lv === 'E' ? 1 : lv === 'M' ? 2 : 3), c.id);
    if (seed <= 2) assert.equal(JSON.stringify(AU.gen.provCase(t, lv, seed)), JSON.stringify(c));
  }
});
test('stories and quizzes: every generated transaction reads as a sentence; stories are endless and repeatable', () => {
  for (const topic of AU.gen.TOPICS.map(t => t.id)) for (let seed = 1; seed <= 8; seed++) {
    const d = AU.gen.make({topic, level: 'H', seed});
    d.txns.forEach(t => { const s = AU.gen.say(t); assert.ok(s !== t.action && !/undefined|NaN|\.\.$/.test(s), `${topic} ${t.action}: ${s}`); });
  }
  const a = AU.gen.story({theme: 'bakery', level: 'M', seed: 4}), b = AU.gen.story({theme: 'bakery', level: 'M', seed: 4}), c = AU.gen.story({theme: 'bakery', level: 'M', seed: 5});
  assert.equal(JSON.stringify(a.items), JSON.stringify(b.items)); assert.notEqual(JSON.stringify(a.items), JSON.stringify(c.items));
  assert.ok(a.items.length >= 16 && a.items[0].action === 'capital' && a.theme.id === 'bakery');
  const biz = new AU.Business({name: a.theme.name}); a.items.forEach(t => assert.ok(biz.add(t.action, t.params, {date: t.date}).ok, t.text));
  assert.equal(AU.gen.say({action: 'buyGoods', params: {amount: rs(15000), mode: 'credit', party: 'Ravi'}}), 'Bought goods worth ₹15,000 on credit from Ravi');
  // the endless quizzes: 40 questions in a row always fit the running business
  for (const topic of ['drcr', 'journal']) { const q = new AU.Business({name: 'Q'}); for (let i = 0; i < 40; i++) { const mv = AU.gen.extend(q, {topic, seed: 3, theme: 'grocery'}); assert.ok(mv, topic + i); assert.ok(q.add(mv.action, mv.params, {date: mv.date}).ok); } }
});
test('subsidiary books: the notes illustrations, routing, and generated months that agree with the ledger', () => {
  const [b1, b2, b3, b4, b5] = P.SB_CASES.map(c => AU.sub.solveCase(c));
  assert.deepEqual([R2(b1.cb.close.cash), R2(b1.cb.tot.cash), b1.cb.single, R2(b1.day.P.total), b1.jp.length], [41000, 96900, true, 6000, 1]);
  assert.deepEqual([b2.cb.close.cash, b2.cb.close.bank, b2.cb.tot.cash, b2.cb.tot.bank].map(R2), [5500, -47150, 42000, 90150]);
  assert.equal(b2.cb.dr.find(x => x.k === 'cd').particulars, 'Balance c/d (overdraft)', 'the closing overdraft is carried down on the debit side');
  assert.equal(b2.cb.dr.filter(x => x.contra).length + b2.cb.cr.filter(x => x.contra).length, 4, 'two contra entries, both sides marked C');
  assert.deepEqual([R2(b3.day.P.total), R2(-b3.parties['Orient Publishers']), R2(-b3.parties['Kalyani Publishers'])], [100800, 76860, 23940]);
  assert.deepEqual([R2(b4.day.S.total), R2(b4.parties['Bright Public School'])], [62140, 42940]);
  assert.deepEqual([R2(b5.spent), R2(b5.balance), R2(b5.reimburse)], [3835, 1165, 3835]);
  const bk = (action, params) => AU.sub.bookOf({action, params}).book;
  assert.deepEqual([bk('buyGoods', {mode: 'credit'}), bk('buyGoods', {mode: 'cash'}), bk('buyAsset', {mode: 'credit'}), bk('sellGoods', {mode: 'bank'}), bk('purchaseReturn', {}), bk('drawGoods', {}), bk('deposit', {})],
    ['P', 'CB', 'JP', 'CB', 'PR', 'JP', 'CB']);
  assert.ok(P.SB_WHICH.length === 20 && P.SB_WHICH.every(([, b]) => AU.sub.BOOKS[b]));
  for (const [topic, lv] of [['cashbank', 'E'], ['credit', 'M'], ['mixed', 'M']]) for (let seed = 1; seed <= 15; seed++) {
    const r = AU.sub.solveCase({kind: 'biz', spec: {topic, level: lv, seed}}), k = r.business.books();
    assert.equal(r.cb.close.cash, k.bal('cash'), `${topic}${seed}: cash column = Cash A/c`); assert.equal(r.cb.close.bank, k.bal('bank'), `${topic}${seed}: bank column = Bank A/c`);
    assert.equal(r.day.S.total + r.cb.dr.filter(x => x.particulars === 'To Sales A/c').reduce((t, x) => t + x.amt, 0), 0 - k.bal('sales'), `${topic}${seed}: Sales A/c = Sales Book + cash sales`);
    const vendor = AU.gen.THEMES.find(t => t.name === r.business.name).vendor;
    assert.ok(r.business.active.filter(t => t.action === 'purchaseReturn').every(t => t.params.party !== vendor), 'goods are returned to goods suppliers only');
  }
});
test('GST: invoice, set-off order, the notes illustrations and endless months', () => {
  const inv = AU.gst.invoice({list: rs(80000), td: 10, extra: rs(2000), rate: 18, type: 'intra'});
  assert.deepEqual([inv.taxable, inv.tax.C, inv.tax.S, inv.total].map(R2), [74000, 6660, 6660, 87320]);   // notes 12.5
  assert.equal(R2(AU.gst.invoice({list: rs(50000), td: 20, rate: 18, type: 'inter'}).tax.I), 7200);      // MCQ 5
  const so = AU.gst.setoff({I: rs(72000), C: rs(10800), S: rs(10800)}, {I: rs(54000), C: rs(22500), S: rs(22500)});
  assert.deepEqual(so.steps.map(s => [s.credit, s.against, R2(s.amt)]), [['I', 'I', 54000], ['I', 'C', 18000], ['C', 'C', 4500], ['S', 'S', 10800]]);
  assert.deepEqual([R2(so.pay.S), R2(so.carry.C)], [11700, 6300]);
  const cs = AU.gst.setoff({C: rs(5000)}, {S: rs(5000)}); assert.deepEqual([R2(cs.pay.S), R2(cs.carry.C)], [5000, 5000], 'CGST credit never pays SGST');
  const [g1, g2, g3, g4, g5] = P.GST_CASES.map(c => AU.gst.solveCase(c));
  const jt = r => R2(r.all.reduce((t, e) => t + e.lines.filter(l => l.side === 'dr').reduce((a, l) => a + l.amt, 0), 0));
  assert.deepEqual([R2(g1.pay.C), R2(g1.pay.S), jt(g1)], [2900, 2900, 838200]);
  assert.deepEqual([R2(g2.pay.S), R2(g2.carry.C), jt(g2)], [11700, 6300, 1361600]);
  assert.deepEqual([R2(g3.pay.I), R2(g3.input.C), jt(g3)], [720, 8640, 464540]);
  assert.deepEqual([R2(g4.rows[0].total), R2(g4.output.S), g4.names.S, g4.setoffEntries.length], [59000, 4500, 'UTGST', 0]);
  assert.deepEqual([...g5.stages.map(s => R2(s.paid)), R2(g5.total)], [18000, 5400, 3600, 27000]);
  for (const lv of ['E', 'M', 'H']) for (let seed = 1; seed <= 40; seed++) {
    const c = AU.gen.gstCase(lv, seed); assert.ok(c, lv + seed);
    const r = AU.gst.solveCase(c);
    assert.ok(r.all.every(e => e.lines.filter(l => l.side === 'dr').reduce((a, l) => a + l.amt, 0) === e.lines.filter(l => l.side === 'cr').reduce((a, l) => a + l.amt, 0)), c.id + ' entries balance');
    const used = r.steps.reduce((t, s) => t + s.amt, 0);
    assert.equal(used, r.totalIn - (r.carry.C + r.carry.S + r.carry.I), c.id + ' credit used + carried = credit'); assert.equal(used + r.paid, r.totalOut, c.id + ' credit used + cash = output');
    assert.ok(!r.steps.some(s => (s.credit === 'C' && s.against === 'S') || (s.credit === 'S' && s.against === 'C')), c.id + ' C and S never cross');
    if (seed <= 2) assert.equal(JSON.stringify(AU.gen.gstCase(lv, seed)), JSON.stringify(c));
  }
});
test('BRS: the notes illustrations, overdrafts, amended cash book, extracts and endless problems', () => {
  const P = AU.packs.class11, S = c => AU.brs.solveCase(P.BRS_CASES.find(x => x.id === c));
  const b1 = S('b1'), b2 = S('b2'), b3 = S('b3'), b4 = S('b4'), b5 = S('b5'), b6 = S('b6'), b7 = S('b7'), b8 = S('b8'), b9 = S('b9');
  assert.equal(R2(b1.result), 46050);
  assert.deepEqual([b2.brs.plus, b2.brs.minus, b2.result].map(R2), [75030, 17600, 57430]);
  assert.deepEqual([b3.brs.plus, b3.brs.minus, b3.result].map(R2), [20000, 49650, -29650]);
  assert.equal(b3.brs.endLabel, 'Overdraft as per Pass Book (Dr.)');
  assert.deepEqual([b4.brs.plus, b4.brs.minus, b4.result].map(R2), [26200, 64000, -37800]);
  assert.deepEqual([b5.brs.plus, b5.brs.minus, b5.result].map(R2), [29000, 31100, -2100]);
  assert.deepEqual([b6.amendedClose, b6.result, b6.amended.tot].map(R2), [24000, 19200, 34850]);
  assert.deepEqual(b6.amended.cr.map(x => x.p), ['By Bank Charges A/c', 'By Insurance Premium A/c', 'By Rohan (cheque dishonoured)', 'By Undercasting of credit side', 'By Balance c/d']);
  assert.deepEqual([b7.amendedClose, b7.result, b7.amended.tot].map(R2), [-15000, -12500, 20000]);
  assert.deepEqual([b8.result, b8.cbClose].map(R2), [25270, 22400]);
  assert.deepEqual(b8.items.map(i => i.kind), ['unpresented', 'uncollected', 'directDeposit', 'charges', 'interestCr']);
  assert.deepEqual([b9.result, b9.amendedClose].map(R2), [46500, 42500]);
  // overdraft written as a positive figure: every item reverses, same answer
  assert.deepEqual([b3.brs.addLess.od, R2(b3.brs.addLess.result)], [true, 29650]);
  // from the pass book every item is reversed
  const it = [{kind: 'unpresented', amt: rs(4000)}, {kind: 'charges', amt: rs(200)}];
  assert.deepEqual(AU.brs.statement({from: 'cb', bal: rs(10000), items: it}).rows.map(r => r.side), ['plus', 'minus']);
  assert.deepEqual(AU.brs.statement({from: 'pb', bal: rs(10000), items: it}).rows.map(r => r.side), ['minus', 'plus']);
  assert.equal(R2(AU.brs.statement({from: 'pb', bal: rs(-5000), items: [{kind: 'charges', amt: rs(200)}]}).result), -4800);   // MCQ 6
  assert.equal(AU.brs.resolve({kind: 'recWrong', actual: rs(2700), recorded: rs(7200)}).d, -1);   // self-test 3: receipt overstated → Minus
  assert.throws(() => AU.brs.solve({from: 'pb', bal: rs(100), amend: true, items: []}));
  // a running business
  const fb = AU.brs.fromBusiness(P.load(P.ABC_DEMO));
  assert.ok(fb && fb.brs.result === fb.pbClose && fb.items.some(i => i.kind === 'charges'));
  for (const lv of ['E', 'M', 'H']) for (let seed = 1; seed <= 45; seed++) {
    const c = AU.gen.brsCase(lv, seed); assert.ok(c, lv + seed);
    const r = AU.brs.solveCase(c);
    assert.ok(r.result !== 0, c.id);
    if (lv === 'E') assert.ok(c.from === 'cb' && c.bal > 0 && r.result > 0, c.id);
    if (r.amended) assert.equal(r.amended.dr.reduce((t, x) => t + x.amt, 0), r.amended.cr.reduce((t, x) => t + x.amt, 0), c.id);
    if (seed <= 2) assert.equal(JSON.stringify(AU.gen.brsCase(lv, seed)), JSON.stringify(c));
  }
  for (const th of AU.gen.THEMES) assert.ok(AU.gen.brsExtract('M', 1, th.id).who === th.name);
});
test('Adjustments: the notes Problems 1–4, the two-effect rule, entries, a running business and endless problems', () => {
  const S = id => AU.adj.solveCase(P.ADJ_CASES.find(c => c.id === id));
  const f1 = S('f1'), f2 = S('f2'), f3 = S('f3'), f4 = S('f4');
  assert.deepEqual([f1.gp, f1.np, f1.bsTotal, f1.tradingTotal, f1.plTotal, f1.capClose, f1.loanOut].map(R2), [148000, 69900, 337200, 506500, 164000, 223700, 1000]);
  assert.deepEqual([f2.gp, f2.np, f2.bsTotal, f2.pddCharge, f2.pdisc, f2.debtors].map(R2), [150000, 43058, 444358, 6400, 2242, 109858]);
  assert.deepEqual([f3.gp, f3.np, f3.bsTotal, f3.mgr, f3.capClose, f3.icAmt].map(R2), [179500, 40000, 400800, 2000, 328800, 18000]);
  assert.deepEqual([f4.gp, f4.np, f4.bsTotal, f4.mgr, f4.pddExcess, f4.debtors].map(R2), [126000, 54000, 307240, 6000, 1440, 66240]);
  // the notes' layouts: outstanding expenses grouped, the debtors ladder, the capital account
  assert.deepEqual(f1.bs.liab.find(l => l.p === 'Outstanding Expenses').inner.map(x => [x.l, R2(x.amt)]), [['Wages', 3000], ['Salaries', 3500]]);
  assert.deepEqual(f2.bs.assets.find(l => l.p === 'Debtors').inner.map(x => R2(x.amt)), [120000, -2000, 118000, -5900, 112100, -2242]);
  assert.deepEqual(f3.bs.liab[0].inner.map(x => R2(x.amt)), [300000, 18000, 40000, 358000, -28000, -1200]);
  assert.equal(f4.pl.cr.find(l => /Provision for Doubtful Debts/.test(l.p)).amt, rs(1440));
  // two effects for an adjustment below the TB; fire with a claim has three; every adjusting entry balances
  f1.effects.forEach(e => assert.equal(e.places.length, 2, e.t));
  assert.equal(f3.effects.find(e => e.t === 'fire').places.length, 3);
  [f1, f2, f3, f4].forEach(r => r.entries.forEach(e => assert.equal(e.lines.filter(l => l[1] === 'dr').reduce((t, l) => t + l[2], 0), e.lines.filter(l => l[1] === 'cr').reduce((t, l) => t + l[2], 0))));
  assert.throws(() => AU.adj.solve({tb: [{name: 'Cash', amt: rs(100), cls: 'ca'}], adj: []}), /does not agree/);
  assert.throws(() => AU.adj.solveCase(Object.assign({}, P.ADJ_CASES[0], {adj: [{t: 'out', item: 'Telephone', amt: 100}]})), /No expense called Telephone/);
  // manager's commission after charging: 1,32,000 × 10/110 = 12,000 (MCQ 4)
  const m = AU.adj.solve({tb: [{name: 'Sales', amt: rs(132000), cls: 'sales'}, {name: 'Capital', amt: rs(0), cls: 'cap'}, {name: 'Cash', amt: rs(132000), cls: 'ca'}], adj: [{t: 'mgr', pct: 10, basis: 'after'}]});
  assert.equal(R2(m.mgr), 12000);
  // a running business's trial balance: its own figures agree with its statements
  const b = new AU.Business({name: 'Year End', owner: 'You'});
  [['capital', {amount: rs(100000), mode: 'cash'}], ['buyGoods', {amount: rs(40000), mode: 'cash'}], ['sellGoods', {amount: rs(30000), mode: 'credit', party: 'Kumar'}], ['payExpense', {account: 'rent', amount: rs(2000), mode: 'cash'}], ['closingStock', {amount: rs(20000)}]].forEach(([a, p]) => assert.ok(b.add(a, p).ok, a));
  const fb = AU.adj.fromBooks(b.books()), y = AU.adj.solve({tb: fb.tb, adj: [{t: 'cstock', amt: fb.closingStock}]});
  assert.equal(y.np, b.books().statements.pl.np);
  assert.equal(R2(y.np), 8000);
  for (const lv of ['E', 'M', 'H']) for (let seed = 1; seed <= 40; seed++) {
    const c = AU.gen.adjCase(lv, seed); assert.ok(c, lv + seed);
    const r = AU.adj.solveCase(c);
    assert.ok(r.gp > 0 && r.np > 0 && r.bsTotal % 100 === 0, c.id);
    if (seed <= 2) assert.equal(JSON.stringify(AU.gen.adjCase(lv, seed)), JSON.stringify(c));
  }
});
test('Exam Practice: numeric questions are reproducible, whole-rupee and diagnose the slips; the banks are sound', () => {
  const E = AU.exam;
  for (const k of Object.keys(E.NUM)) for (let s = 1; s <= 30; s++) {
    const x = E.num(k, s);
    assert.equal(JSON.stringify(E.num(k, s)), JSON.stringify(x), k + s);
    assert.ok(Number.isInteger(x.ans) && x.wrong.length && x.wrong.every(w => E.MISTAKES[w[1]] && w[0] !== x.ans), k + s);
    assert.deepEqual(E.diagnose(x, x.ans), {ok: true});
    x.wrong.forEach(w => assert.equal(E.diagnose(x, w[0]).mistake, w[1]));
  }
  const p = E.num('pddCharge', 1);
  assert.equal(E.diagnose(p, p.p.b + p.p.f + p.p.D * p.p.p / 100 - p.p.o).mistake, 'pdd-base');
  assert.equal(E.TRAPS.length, 72);
  E.TRAPS.forEach(t => { assert.ok(E.MISTAKES[t.m], t.id); t.opts.forEach((o, i) => assert.ok(i === t.a ? !o[1] : o[1].length > 5, t.id + i)); });
  assert.ok(E.LABQ.length >= 300 && E.LABQ.every(x => x.a >= 0 && x.a < x.opts.length));
});
const R2 = v => v / 100;
