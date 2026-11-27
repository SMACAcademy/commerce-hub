/* Accounting Universe — demo generator (Class 11). No DOM; runs in the browser and in Node.
   AU.gen.make({topic, level, seed, theme?}) → a whole demo business: a seeded, reproducible list of transactions that
   leans on one topic (and the topics before it), always valid for the engine, with the concepts it covers.
   AU.gen.extend(biz, spec) → one more fitting transaction for a business already running ("Next, next, next").
   AU.gen.suggest(action, presets, books) → sensible pre-filled values for the Playground form.
   The same demo number always gives the same demo. Money is integer paise inside; rupees are used only for sizing. */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const rs = x => AU.money.rs(x), toR = p => p / 100;

  /* ---------- seeded random numbers (mulberry32) ---------- */
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const hash = s => [...String(s)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const between = (r, a, b) => a + (b - a) * r();
  const round = v => { const step = v >= 20000 ? 1000 : v >= 5000 ? 500 : 100; return Math.max(step, Math.round(v / step) * step); };

  /* ---------- business themes ---------- */
  const THEMES = [
    {id: 'sweets', name: 'Thendral Sweets', goods: 'sweets and savouries', scale: 1, suppliers: ['Ravi', 'Lakshmi Dairy', 'Sri Murugan Sugar Co.'], customers: ['Kumar', 'Hotel Annapoorna', 'Meena Caterers'], vendor: 'Modern Furniture Co.'},
    {id: 'stationery', name: 'Vidya Stationery Mart', goods: 'books, pens and paper', scale: 0.8, suppliers: ['Anand Paper Mills', 'Priya', 'Classmate Distributors'], customers: ['St. Mary’s School', 'Arjun', 'Kavya Tuition Centre'], vendor: 'Office Needs Ltd.'},
    {id: 'mobiles', name: 'Signal Mobiles', goods: 'phones and accessories', scale: 3, suppliers: ['Galaxy Distributors', 'Faisal', 'TechLink & Co.'], customers: ['Ramesh', 'Sunrise Hostel', 'Divya'], vendor: 'ShopFit Interiors Ltd.'},
    {id: 'bakery', name: 'Golden Crust Bakery', goods: 'bread and cakes', scale: 0.8, suppliers: ['Annapurna Flour Mills', 'Joseph', 'Cocoa Bean Co.'], customers: ['Café Brew', 'Fatima', 'Green Park Hotel'], vendor: 'Oven Masters Ltd.'},
    {id: 'garments', name: 'Kalpana Garments', goods: 'shirts and sarees', scale: 2, suppliers: ['Tiruppur Knits', 'Gurpreet', 'Silk House & Sons'], customers: ['Anita', 'Wedding Bells Boutique', 'Rahul'], vendor: 'Display Racks Co.'},
    {id: 'hardware', name: 'Iron Gate Hardware', goods: 'tools, pipes and paint', scale: 2, suppliers: ['Steelcraft Industries', 'Mohan', 'ColourPlus Paints Ltd.'], customers: ['BuildRight Contractors', 'Suresh', 'Sai Constructions'], vendor: 'Rack & Shelf Co.'},
    {id: 'bookshop', name: 'Pages Book House', goods: 'books', scale: 1, suppliers: ['Orient Publishers', 'Nisha', 'Kitab Mahal & Co.'], customers: ['City Library', 'Vikram', 'Little Stars School'], vendor: 'Wooden Works Ltd.'},
    {id: 'electricals', name: 'Bright Spark Electricals', goods: 'fans, lights and wires', scale: 2.5, suppliers: ['PowerLine Cables Ltd.', 'Imran', 'Sunshine Lamps Co.'], customers: ['Green Homes Builders', 'Lata', 'Metro Offices'], vendor: 'Counter Craft Co.'},
    {id: 'pharmacy', name: 'Arogya Medicals', goods: 'medicines', scale: 1.5, suppliers: ['HealWell Pharma Ltd.', 'Deepak', 'CureAll Distributors'], customers: ['Sunrise Clinic', 'Rekha', 'Care Nursing Home'], vendor: 'Medi Shelf Co.'},
    {id: 'grocery', name: 'Fresh Basket Grocers', goods: 'groceries', scale: 1.2, suppliers: ['Farm Fresh Traders', 'Balaji', 'Golden Grains Co.'], customers: ['Shanti', 'Hotel Saravana', 'Ashok'], vendor: 'Modern Furniture Co.'},
  ];
  const LEVELS = {E: {label: 'Easy', n: [7, 9]}, M: {label: 'Medium', n: [16, 20]}, H: {label: 'Hard', n: [30, 36]}};

  /* ---------- moves: each returns {action, params} or null when it does not fit the books now ---------- */
  const EXP_INDIRECT = ['rent', 'salary', 'electricity', 'advertisement', 'stationery', 'telephone', 'insurance', 'repairs', 'carriageOutwards'];
  const EXP_DIRECT = ['wages', 'carriageInwards'];
  const INCOME = ['commission', 'interestReceived', 'rentReceived'];
  function cx(b, r, th, topic) {
    const g = id => toR(b.bal(id)), parties = sign => b.accounts.filter(a => a.acc.startsWith('p:') && Math.sign(a.bal) === sign).map(a => ({name: a.name, owed: toR(Math.abs(a.bal))}));
    const purchases = g('purchases') + g('purchasesReturn'), sales = -g('sales') - g('salesReturn');
    // goods still on hand at cost, estimated with a normal trading markup (keeps sales within the goods bought)
    const onHand = purchases - sales / 1.3;
    return {b, r, th, topic, s: th.scale, cash: g('cash'), bank: g('bank'), loan: -g('bankLoan'), purchases, sales, onHand,
      stock: b.stock.value == null ? null : toR(b.stock.value), creditors: parties(-1), debtors: parties(1)};
  }
  const amt = (c, base, lo, hi) => round(base * c.s * between(c.r, lo == null ? 0.6 : lo, hi == null ? 1.4 : hi));
  /** pay from cash or bank (whichever can afford it, chosen at random); null if neither can */
  const from = (c, a, allow) => { const o = (allow || ['cash', 'bank']).filter(m => (m === 'cash' ? c.cash : c.bank) >= a + 200); return o.length ? pick(c.r, o) : null; };
  const supplier = c => (c.topic.id === 'ledger' ? c.th.suppliers[0] : pick(c.r, c.th.suppliers));
  const customer = c => (c.topic.id === 'ledger' ? c.th.customers[0] : pick(c.r, c.th.customers));
  const P = (action, params) => ({action, params: Object.fromEntries(Object.entries(params).map(([k, v]) => [k, ['amount', 'cost', 'discount'].includes(k) ? rs(v) : v]))});
  const MOVES = {
    capital: c => P('capital', {amount: amt(c, 100000, 0.8, 1.6), mode: 'cash'}),
    moreCapital: c => P('capital', {amount: amt(c, 20000), mode: pick(c.r, ['cash', 'bank'])}),
    deposit: c => (c.cash >= 6000 ? P('deposit', {amount: round(c.cash * between(c.r, 0.3, 0.6))}) : null),
    withdraw: c => (c.bank >= 4000 ? P('withdraw', {amount: round(c.bank * between(c.r, 0.1, 0.3))}) : null),
    buyGoodsCash: c => { const a = amt(c, 12000); const m = from(c, a); return m ? P('buyGoods', {amount: a, mode: m}) : null; },
    buyGoodsCredit: c => P('buyGoods', {amount: amt(c, 15000), mode: 'credit', party: supplier(c)}),
    sell: (c, mode) => {
      if (c.purchases <= 0) return null;
      const withCost = !!c.topic.withCost;
      if (withCost) { if (!c.stock || c.stock < 1000) return null; const cost = round(c.stock * between(c.r, 0.2, 0.5)); if (cost > c.stock) return null;
        return P('sellGoods', Object.assign({amount: round(cost * between(c.r, 1.2, 1.5)), mode, cost}, mode === 'credit' ? {party: customer(c)} : {})); }
      if (c.onHand < 1500) return null;
      return P('sellGoods', Object.assign({amount: round(c.onHand * between(c.r, 0.2, 0.5) * between(c.r, 1.2, 1.45)), mode}, mode === 'credit' ? {party: customer(c)} : {}));
    },
    sellCash: c => MOVES.sell(c, 'cash'), sellBank: c => MOVES.sell(c, 'bank'), sellCredit: c => MOVES.sell(c, 'credit'),
    purchaseReturn: c => { const x = c.creditors.filter(p => p.owed >= 1000 && p.name !== c.th.vendor); /* goods go back to a goods supplier, not to the furniture dealer */ if (!x.length) return null; const p = pick(c.r, x); return P('purchaseReturn', {party: p.name, amount: Math.min(p.owed, round(p.owed * between(c.r, 0.08, 0.2)))}); },
    salesReturn: c => { const x = c.debtors.filter(p => p.owed >= 1000); if (!x.length) return null; const p = pick(c.r, x);
      if (c.topic.withCost) { const back = Math.min(p.owed, round(p.owed * between(c.r, 0.08, 0.2))); return P('salesReturn', {party: p.name, amount: back, cost: round(back * 0.75)}); }
      return P('salesReturn', {party: p.name, amount: Math.min(p.owed, round(p.owed * between(c.r, 0.08, 0.2)))}); },
    payCreditor: (c, disc) => {
      const x = c.creditors.filter(p => p.owed >= 500); if (!x.length) return null; const p = pick(c.r, x);
      const full = disc || c.r() < 0.5, d = disc ? Math.max(10, Math.round(p.owed * between(c.r, 0.02, 0.05) / 10) * 10) : 0;
      const a = full ? p.owed - d : Math.min(p.owed, round(p.owed * between(c.r, 0.3, 0.7))); const m = from(c, a); if (!m || a <= 0) return null;
      return P('payCreditor', Object.assign({party: p.name, amount: a, mode: m}, d ? {discount: d} : {}));
    },
    payCreditorDisc: c => MOVES.payCreditor(c, true),
    receiveDebtor: (c, disc) => {
      const x = c.debtors.filter(p => p.owed >= 500); if (!x.length) return null; const p = pick(c.r, x);
      const full = disc || c.r() < 0.5, d = disc ? Math.max(10, Math.round(p.owed * between(c.r, 0.02, 0.05) / 10) * 10) : 0;
      const a = full ? p.owed - d : Math.min(p.owed, round(p.owed * between(c.r, 0.3, 0.7))); if (a <= 0) return null;
      return P('receiveFromDebtor', Object.assign({party: p.name, amount: a, mode: pick(c.r, ['cash', 'bank'])}, d ? {discount: d} : {}));
    },
    receiveDebtorDisc: c => MOVES.receiveDebtor(c, true),
    buyAssetCash: c => { const a = amt(c, 18000); const m = from(c, a); return m ? P('buyAsset', {asset: pick(c.r, ['furniture', 'computers', 'machinery']), amount: a, mode: m}) : null; },
    buyAssetCredit: c => P('buyAsset', {asset: pick(c.r, ['furniture', 'machinery', 'computers', 'vehicles']), amount: amt(c, 25000), mode: 'credit', party: c.th.vendor}),
    payExpense: (c, list, only) => { const e = pick(c.r, list || EXP_INDIRECT), a = amt(c, e === 'salary' ? 6000 : e === 'rent' ? 4000 : 1500); const m = from(c, a, only); return m ? P('payExpense', {expense: e, amount: a, mode: m}) : null; },
    payExpenseBank: c => MOVES.payExpense(c, null, ['bank']),
    // wages and carriage inwards are part of the cost of goods: keep them to a few per cent of the goods bought
    directExpense: c => { if (c.purchases < 3000) return null; const a = round(Math.max(300, c.purchases * between(c.r, 0.02, 0.05))); const m = from(c, a); return m ? P('payExpense', {expense: pick(c.r, EXP_DIRECT), amount: a, mode: m}) : null; },
    receiveIncome: c => P('receiveIncome', {income: pick(c.r, INCOME), amount: amt(c, 1500), mode: pick(c.r, ['cash', 'bank'])}),
    takeLoan: c => (c.loan > 0 && c.r() < 0.7 ? null : P('takeLoan', {amount: amt(c, 50000), mode: 'bank'})),
    repayLoan: c => { if (c.loan < 2000) return null; const a = Math.min(c.loan, round(c.loan * between(c.r, 0.1, 0.3))); const m = from(c, a); return m ? P('repayLoan', {amount: a, mode: m}) : null; },
    payInterest: c => { if (c.loan <= 0) return null; const a = Math.max(100, Math.round(c.loan * 0.01 / 100) * 100); const m = from(c, a); return m ? P('payInterest', {amount: a, mode: m}) : null; },
    drawCash: c => { const a = amt(c, 2500); const m = from(c, a); return m ? P('drawCash', {amount: a, mode: m}) : null; },
    drawGoods: c => { if (c.purchases < 3000 || (c.topic.withCost && (!c.stock || c.stock < 2000))) return null; return P('drawGoods', {amount: round(Math.min(c.stock || c.purchases, c.purchases) * between(c.r, 0.02, 0.06))}); },
  };

  /* ---------- topics (chapter order) ---------- */
  const W = (o) => o;
  const BASIC = {buyGoodsCash: 3, buyGoodsCredit: 2, sellCash: 3, sellCredit: 2, payExpense: 3, receiveIncome: 1, drawCash: 1, buyAssetCash: 1, payCreditor: 2, receiveDebtor: 2};
  const TOPICS = [
    {id: 'equation', ch: '5', title: 'Accounting equation', blurb: 'Every transaction changes at least two things, and Assets = Capital + Liabilities still holds. Sales carry their cost, so profit shows straight away.',
      withCost: true, w: W({buyAssetCash: 3, buyAssetCredit: 2, buyGoodsCash: 3, buyGoodsCredit: 3, sellCash: 3, sellCredit: 2, takeLoan: 1, payExpense: 3, receiveIncome: 2, drawCash: 2, payCreditor: 2, receiveDebtor: 2, moreCapital: 1}),
      must: {E: ['buyAssetCash', 'buyGoodsCredit', 'payExpense'], M: ['buyAssetCash', 'buyGoodsCredit', 'sellCash', 'takeLoan', 'payExpense', 'receiveIncome', 'drawCash'], H: ['buyAssetCredit', 'buyGoodsCredit', 'sellCredit', 'takeLoan', 'payExpense', 'receiveIncome', 'drawCash', 'payCreditor', 'receiveDebtor', 'drawGoods']}},
    {id: 'drcr', ch: '6', title: 'Rules of debit and credit', blurb: 'Personal, real and nominal accounts all appear: people and firms, cash and property, expenses and incomes.',
      w: W(Object.assign({}, BASIC, {deposit: 1, takeLoan: 1, buyAssetCredit: 1})), must: {E: ['buyGoodsCredit', 'payExpense', 'receiveIncome'], M: ['buyGoodsCredit', 'sellCredit', 'payExpense', 'receiveIncome', 'buyAssetCash', 'drawCash', 'takeLoan'], H: ['buyGoodsCredit', 'sellCredit', 'payExpense', 'receiveIncome', 'buyAssetCredit', 'drawCash', 'takeLoan', 'payCreditor', 'receiveDebtor', 'deposit']}},
    {id: 'journal', ch: '8', title: 'Journal entries', blurb: 'Simple, compound and contra entries: cash and credit dealings, settlement discounts, drawings in cash and in goods.',
      w: W(Object.assign({}, BASIC, {deposit: 2, withdraw: 1, payCreditorDisc: 1, receiveDebtorDisc: 1, drawGoods: 1, takeLoan: 1, payInterest: 1})), must: {E: ['buyGoodsCredit', 'deposit', 'payExpense'], M: ['buyGoodsCredit', 'sellCredit', 'deposit', 'payCreditorDisc', 'drawGoods', 'payExpense'], H: ['payExpense', 'buyGoodsCredit', 'sellCredit', 'deposit', 'withdraw', 'payCreditorDisc', 'receiveDebtorDisc', 'drawGoods', 'takeLoan', 'payInterest']}},
    {id: 'credit', ch: '8', title: 'Credit dealings, returns and discounts', blurb: 'Debtors and creditors: credit sales and purchases, goods returned both ways, settlement discounts.',
      w: W({buyGoodsCredit: 5, sellCredit: 5, purchaseReturn: 3, salesReturn: 3, payCreditor: 3, receiveDebtor: 3, payCreditorDisc: 2, receiveDebtorDisc: 2, buyGoodsCash: 1, sellCash: 1, payExpense: 1}),
      must: {E: ['buyGoodsCredit', 'sellCredit', 'purchaseReturn'], M: ['buyGoodsCredit', 'sellCredit', 'purchaseReturn', 'salesReturn', 'payCreditorDisc', 'receiveDebtor'], H: ['buyGoodsCredit', 'sellCredit', 'purchaseReturn', 'salesReturn', 'payCreditorDisc', 'receiveDebtorDisc', 'payCreditor', 'receiveDebtor']}},
    {id: 'cashbank', ch: '8', title: 'Cash and bank (contra entries)', blurb: 'Money moving between cash and bank, and payments and receipts by cheque or UPI.',
      w: W({deposit: 4, withdraw: 3, buyGoodsCash: 2, sellCash: 2, sellBank: 2, payExpense: 2, payExpenseBank: 2, receiveIncome: 1, takeLoan: 1, payInterest: 1, drawCash: 1}),
      must: {E: ['deposit', 'withdraw', 'payExpenseBank'], M: ['deposit', 'withdraw', 'payExpenseBank', 'sellBank', 'takeLoan'], H: ['deposit', 'withdraw', 'payExpenseBank', 'sellBank', 'takeLoan', 'payInterest', 'deposit', 'withdraw']}},
    {id: 'ledger', ch: '9', title: 'Ledger posting and balancing', blurb: 'One main supplier and one main customer, many postings — long accounts to post and balance.',
      w: W({buyGoodsCredit: 4, sellCredit: 4, payCreditor: 3, receiveDebtor: 3, buyGoodsCash: 2, sellCash: 2, deposit: 1, payExpense: 2, purchaseReturn: 1, salesReturn: 1}),
      must: {E: ['buyGoodsCredit', 'sellCredit', 'payCreditor'], M: ['buyGoodsCredit', 'sellCredit', 'payCreditor', 'receiveDebtor', 'buyGoodsCredit', 'sellCredit'], H: ['buyGoodsCredit', 'sellCredit', 'payCreditor', 'receiveDebtor', 'buyGoodsCredit', 'sellCredit', 'payCreditor', 'receiveDebtor', 'purchaseReturn']}},
    {id: 'tb', ch: '14', title: 'Trial balance', blurb: 'Many different accounts, with debit and credit balances to list and total.',
      w: W(Object.assign({}, BASIC, {buyAssetCredit: 1, takeLoan: 1, payInterest: 1, deposit: 1, purchaseReturn: 1, salesReturn: 1, directExpense: 1})), must: {E: ['buyGoodsCredit', 'sellCredit', 'payExpense'], M: ['buyGoodsCredit', 'sellCredit', 'payExpense', 'receiveIncome', 'takeLoan', 'buyAssetCash', 'drawCash'], H: ['buyGoodsCredit', 'sellCredit', 'payExpense', 'receiveIncome', 'takeLoan', 'payInterest', 'buyAssetCredit', 'drawCash', 'purchaseReturn', 'salesReturn', 'directExpense']}},
    {id: 'final', ch: '18', title: 'Final accounts', blurb: 'A full period ending with the stock count: returns, direct and indirect expenses, other incomes, a loan with interest, drawings.',
      endStock: true, w: W(Object.assign({}, BASIC, {directExpense: 2, purchaseReturn: 1, salesReturn: 1, takeLoan: 1, payInterest: 1, buyAssetCredit: 1, drawGoods: 1})),
      must: {E: ['buyGoodsCredit', 'sellCash', 'directExpense', 'payExpense'], M: ['buyGoodsCredit', 'sellCredit', 'directExpense', 'payExpense', 'receiveIncome', 'purchaseReturn', 'drawCash'], H: ['buyGoodsCredit', 'sellCredit', 'directExpense', 'directExpense', 'payExpense', 'receiveIncome', 'purchaseReturn', 'salesReturn', 'takeLoan', 'payInterest', 'drawGoods', 'buyAssetCredit']}},
    {id: 'mixed', ch: '5–18', title: 'Everything so far', blurb: 'All Class 11 transactions the engine knows, ending with the stock count.',
      endStock: true, w: W(Object.assign({}, BASIC, {deposit: 1, withdraw: 1, purchaseReturn: 1, salesReturn: 1, payCreditorDisc: 1, receiveDebtorDisc: 1, buyAssetCredit: 1, takeLoan: 1, repayLoan: 1, payInterest: 1, drawGoods: 1, directExpense: 1, moreCapital: 1})),
      must: {E: ['buyGoodsCredit', 'sellCredit', 'payExpense'], M: ['buyGoodsCredit', 'sellCredit', 'deposit', 'payCreditorDisc', 'salesReturn', 'takeLoan', 'payExpense'], H: ['payExpense', 'buyGoodsCredit', 'sellCredit', 'deposit', 'withdraw', 'payCreditorDisc', 'receiveDebtorDisc', 'purchaseReturn', 'salesReturn', 'takeLoan', 'repayLoan', 'payInterest', 'drawGoods', 'directExpense']}},
  ];
  const topicOf = id => TOPICS.find(t => t.id === id) || TOPICS[0];

  /* ---------- what a transaction teaches ---------- */
  function concept(t) {
    const p = t.params, m = p.mode;
    switch (t.action) {
      case 'capital': return 'Capital introduced';
      case 'buyGoods': return m === 'credit' ? 'Credit purchase' : 'Cash purchase';
      case 'sellGoods': return m === 'credit' ? 'Credit sale' : 'Cash sale';
      case 'purchaseReturn': return 'Purchase return (debit note)';
      case 'salesReturn': return 'Sales return (credit note)';
      case 'payCreditor': return p.discount ? 'Discount received' : 'Payment to a creditor';
      case 'receiveFromDebtor': return p.discount ? 'Discount allowed' : 'Receipt from a debtor';
      case 'buyAsset': return m === 'credit' ? 'Fixed asset on credit' : 'Fixed asset purchase';
      case 'payExpense': return EXP_DIRECT.includes(p.expense) ? 'Direct expense' : 'Indirect expense';
      case 'receiveIncome': return 'Other income';
      case 'deposit': case 'withdraw': return 'Contra entry';
      case 'takeLoan': return 'Bank loan';
      case 'repayLoan': return 'Loan repaid';
      case 'payInterest': return 'Interest on loan';
      case 'drawCash': return 'Drawings in cash';
      case 'drawGoods': return 'Drawings in goods';
      case 'closingStock': return 'Closing stock';
      case 'chargeDepreciation': return 'Depreciation';
      case 'sellAsset': return 'Sale of an old asset';
      case 'writeOffBadDebt': return 'Bad debt written off';
      case 'recoverBadDebt': return 'Bad debt recovered';
      default: return t.action;
    }
  }
  const concepts = txns => [...new Set(txns.map(concept))];

  /* ---------- making a demo ---------- */
  const themeOf = spec => (spec.theme && THEMES.find(t => t.id === spec.theme)) || THEMES[Math.abs(hash('theme' + spec.seed)) % THEMES.length];
  const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  function weighted(r, w) { const e = Object.entries(w), tot = e.reduce((s, [, v]) => s + v, 0); let x = r() * tot; for (const [k, v] of e) { x -= v; if (x <= 0) return k; } return e[e.length - 1][0]; }
  /** the move that makes a required move possible (a supplier to return goods to, a loan to pay interest on, cash to spend) */
  const ENABLER = {purchaseReturn: 'buyGoodsCredit', payCreditor: 'buyGoodsCredit', payCreditorDisc: 'buyGoodsCredit', salesReturn: 'sellCredit', receiveDebtor: 'sellCredit', receiveDebtorDisc: 'sellCredit',
    sellCredit: 'buyGoodsCash', sellCash: 'buyGoodsCash', sellBank: 'buyGoodsCash', drawGoods: 'buyGoodsCash', directExpense: 'buyGoodsCash', repayLoan: 'takeLoan', payInterest: 'takeLoan', withdraw: 'deposit', payExpenseBank: 'deposit'};
  /** try a move against the business; records it on success */
  function attempt(b, name, c, date) { const mv = MOVES[name](c); if (!mv) return null; const res = b.add(mv.action, mv.params, {date}); return res.ok ? Object.assign({move: name}, mv, {date}) : null; }

  function make(spec0) {
    const spec = {topic: topicOf(spec0.topic).id, level: LEVELS[spec0.level] ? spec0.level : 'M', seed: Math.max(1, Math.floor(spec0.seed || 1)), theme: spec0.theme || null};
    const topic = topicOf(spec.topic), th = themeOf(spec), r = rng(hash(`${spec.topic}|${spec.level}|${spec.seed}|${th.id}`));
    const [lo, hi] = LEVELS[spec.level].n, n = lo + Math.floor(r() * (hi - lo + 1));
    const b = new AU.Business({name: th.name, owner: 'Owner'});
    let date = '2026-04-01';
    const must = topic.must[spec.level].slice(), done = [];
    attempt(b, 'capital', cx(b.books(), r, th, topic), date);
    if (['cashbank', 'journal', 'tb', 'mixed', 'final'].includes(topic.id) || r() < 0.5) attempt(b, 'deposit', cx(b.books(), r, th, topic), date);
    let guard = 0;
    while (b.active.length < n - (topic.endStock ? 1 : 0) && guard++ < n * 30) {
      date = addDays(date, Math.floor(r() * 3));
      const left = n - b.active.length, c = cx(b.books(), r, th, topic);
      let got = null;
      if (must.length && (r() < must.length / Math.max(1, left - 1) + 0.15)) {
        for (let i = 0; i < must.length && !got; i++) { got = attempt(b, must[i], c, date); if (got) must.splice(i, 1); }
        // none fits yet: record what makes the first one possible (still within the planned length)
        for (let i = 0; i < must.length && !got; i++) got = attempt(b, ENABLER[must[i]] || 'moreCapital', c, date) || (ENABLER[must[i]] ? attempt(b, ENABLER[ENABLER[must[i]]] || 'moreCapital', c, date) : null);
      }
      if (!got) got = attempt(b, weighted(r, topic.w), c, date);
      if (got) done.push(got.move);
    }
    // anything required that still did not fit: try at the end, with its enabler — at most 3 extra transactions
    const cap = n + 3;
    for (let tries = 0; must.length && tries < 12 && b.active.length < cap; tries++) {
      const c = cx(b.books(), r, th, topic);
      if (attempt(b, must[0], c, date)) must.shift(); else attempt(b, ENABLER[must[0]] || 'moreCapital', c, date);
    }
    if (topic.endStock) {
      const k = b.books(), purch = toR(k.bal('purchases') + k.bal('purchasesReturn')), sold = -toR(k.bal('sales') + k.bal('salesReturn'));
      // goods left at cost ≈ purchases − cost of the goods sold (sales at a 25–40 % markup), never below a tenth of purchases
      b.add('closingStock', {amount: rs(round(Math.max(purch * 0.1, purch - sold / between(r, 1.25, 1.4))))}, {date});
    }
    const txns = b.active.map(t => ({date: t.date, action: t.action, params: t.params}));
    return {spec, id: `${topic.id}-${spec.level}-${spec.seed}`, title: `${th.name} · ${topic.title}`, sub: `${LEVELS[spec.level].label} · demo #${spec.seed}`,
      theme: th, topic, level: spec.level, txns, concepts: concepts(txns), business: b};
  }

  /** one more fitting transaction for a running business (deterministic for its length); null if nothing fits */
  function extend(biz, spec0) {
    const topic = topicOf(spec0.topic), th = themeOf(spec0), k = biz.books(), r = rng(hash(`${spec0.topic}|${spec0.seed}|more|${biz.active.length}`));
    if (!biz.active.length) { const mv = MOVES.capital(cx(k, r, th, topic)); return Object.assign(mv, {date: biz.nextDate()}); }
    const last = biz.active[biz.active.length - 1];
    const date = last.action === 'closingStock' ? last.date : addDays(biz.nextDate(), Math.floor(r() * 2));
    for (let i = 0; i < 25; i++) {
      const name = weighted(r, topic.w), mv = MOVES[name](cx(k, r, th, topic));
      if (mv && biz.preview(mv.action, mv.params, {date}).ok) return Object.assign(mv, {date});
    }
    return null;
  }

  /* ---------- Playground: pre-filled values (rupees, as text for the form) ---------- */
  function suggest(action, presets, b) {
    const p = presets || {}, g = id => toR(b.bal(id)), cash = g('cash'), bank = g('bank'), loan = -g('bankLoan');
    const parties = sign => b.accounts.filter(a => a.acc.startsWith('p:') && Math.sign(a.bal) === sign).map(a => ({name: a.name, owed: toR(Math.abs(a.bal))}));
    const cred = parties(-1), debt = parties(1), purchases = g('purchases') + g('purchasesReturn');
    const payMode = a => (cash >= a ? 'cash' : bank >= a ? 'bank' : 'cash');
    const S = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? String(v) : v]));
    const nothing = !b.txns.length;
    switch (action) {
      case 'capital': return S({amount: nothing ? 100000 : 25000, mode: 'cash'});
      case 'buyGoods': { const a = 10000; return S(cash >= a || bank >= a ? {amount: a, mode: payMode(a)} : {amount: a, mode: 'credit', party: 'Ravi'}); }
      case 'sellGoods': { const sold = -g('sales') - g('salesReturn'), left = purchases - sold / 1.3; return S({amount: left > 1000 ? round(Math.min(8000, left * 0.5 * 1.3)) : 8000, mode: 'cash'}); }
      case 'purchaseReturn': return S(cred.length ? {party: cred[0].name, amount: Math.min(cred[0].owed, round(cred[0].owed * 0.1))} : {party: 'Ravi', amount: 1000});
      case 'salesReturn': return S(debt.length ? {party: debt[0].name, amount: Math.min(debt[0].owed, round(debt[0].owed * 0.1))} : {party: 'Kumar', amount: 1000});
      case 'buyAsset': { const a = p.asset === 'machinery' ? 30000 : p.asset === 'vehicles' ? 60000 : 15000;
        return S(cash >= a || bank >= a ? {asset: 'furniture', amount: a, mode: payMode(a)} : {asset: 'furniture', amount: a, mode: 'credit', party: 'Modern Furniture Co.'}); }
      case 'payExpense': { const a = p.expense === 'salary' ? 5000 : p.expense === 'rent' ? 2000 : 1000; return S({amount: a, mode: payMode(a)}); }
      case 'receiveIncome': return S({amount: p.income === 'commission' ? 1500 : 1000, mode: 'cash'});
      case 'payCreditor': return S(cred.length ? {party: cred[0].name, amount: cred[0].owed, mode: payMode(cred[0].owed)} : {party: 'Ravi', amount: 1000, mode: 'cash'});
      case 'receiveFromDebtor': return S(debt.length ? {party: debt[0].name, amount: debt[0].owed, mode: 'cash'} : {party: 'Kumar', amount: 1000, mode: 'cash'});
      case 'takeLoan': return S({amount: 50000, mode: 'bank'});
      case 'repayLoan': { const a = loan > 0 ? Math.min(loan, 10000) : 10000; return S({amount: a, mode: bank >= a ? 'bank' : 'cash'}); }
      case 'payInterest': { const a = loan > 0 ? Math.max(100, Math.round(loan * 0.01 / 100) * 100) : 500; return S({amount: a, mode: bank >= a ? 'bank' : 'cash'}); }
      case 'drawCash': return S({amount: 2000, mode: payMode(2000)});
      case 'drawGoods': return S({amount: 1000});
      case 'deposit': return S({amount: cash >= 2000 ? round(Math.min(10000, cash / 2)) : 10000});
      case 'withdraw': return S({amount: bank >= 2000 ? round(Math.min(5000, bank / 2)) : 5000});
      case 'chargeDepreciation': case 'sellAsset': {
        const owned = b.accounts.filter(a => AU.accounts.get(a.acc).asset && a.bal > 0), x = owned.find(a => a.acc === p.asset) || owned[0];
        if (!x) return S({asset: 'furniture', amount: 1000, mode: 'cash'});
        const bv = toR(x.bal);
        return action === 'chargeDepreciation' ? S({asset: x.acc, amount: round(bv * 0.1)}) : S({asset: x.acc, amount: round(bv * 0.9), mode: 'cash'});
      }
      case 'writeOffBadDebt': return S(debt.length ? {party: debt[0].name, amount: Math.min(debt[0].owed, round(debt[0].owed * 0.2))} : {party: 'Kumar', amount: 1000});
      case 'recoverBadDebt': return S({amount: 1000, mode: 'cash'});
      case 'closingStock': return S({amount: b.stock.value != null ? toR(b.stock.value) : round(Math.max(1000, purchases * 0.3))});
      default: return S({amount: 5000});
    }
  }

  /* ---------- Trial Balance error hunt: endless cases ----------
     tbCase(level, seed): fresh books from the generator, then one book-keeping error placed where it genuinely fits.
     Returns {seed, level, who, demo, base (correct books), err, r (AU.errors.apply result), detail} or null if no error fits. */
  const TRAINEES = ['Asha', 'Bala', 'Chitra', 'Dev', 'Esther', 'Farhan', 'Gita', 'Hari', 'Indu', 'Joseph', 'Kavya', 'Lokesh', 'Meera', 'Naveen', 'Oviya', 'Pranav', 'Rukhsar', 'Sanjay', 'Tara', 'Uday', 'Varsha', 'Yusuf', 'Zoya'];
  const TB_TYPES = {E: {wrongSide: 3, wrongAmt: 3, omitPost: 3, omitAll: 2, reverse: 2, none: 1},
    M: {wrongSide: 2, wrongAmt: 2, omitPost: 2, omitAll: 2, reverse: 2, wrongAcc: 2, principle: 2, journalAmt: 1, tbAmt: 2, none: 1},
    H: {wrongSide: 2, wrongAmt: 2, omitPost: 2, omitAll: 2, reverse: 2, wrongAcc: 2, principle: 2, journalAmt: 2, tbAmt: 2, compensating: 3, none: 1}};
  /** a wrongly written figure: digits swapped (transposition), a slid figure (a zero lost or gained), or a slip */
  function misWrite(r, rupees) {
    const sx = String(rupees), d = [...sx];
    const swaps = []; for (let i = 0; i < d.length - 1; i++) if (d[i] !== d[i + 1] && !(i === 0 && d[i + 1] === '0')) swaps.push(i);
    const kind = swaps.length && r() < 0.55 ? 'transposed' : r() < 0.6 ? 'slid' : 'slip';
    if (kind === 'transposed') { const i = pick(r, swaps); [d[i], d[i + 1]] = [d[i + 1], d[i]]; return {amt: +d.join(''), kind}; }
    if (kind === 'slid') return {amt: rupees % 10 === 0 && (rupees >= 1000 || r() < 0.5) ? rupees / 10 : rupees * 10, kind};
    const step = rupees >= 10000 ? 1000 : 100; return {amt: rupees + (r() < 0.5 ? -step : step) * (1 + Math.floor(r() * 3)), kind};
  }
  /** place one error of a kind where it genuinely fits these books; avoid transactions already used. → {err, detail} or null */
  function place(type, base, r, used) {
    const J = base.journal.filter(j => !used.has(j.index + 1)), n = j => j.index + 1;
    const two = J.filter(j => j.lines.length === 2 && j.action !== 'capital'), J2 = two.length ? two : J.filter(j => j.action !== 'capital');
    if (!J2.length) return null;
    if (type === 'none') return {err: {type}, detail: {}};
    if (type === 'wrongSide' || type === 'omitPost') { const j = pick(r, J2), l = pick(r, j.lines); return {err: {type, txn: n(j), acc: l.acc}, detail: {amt: l.amt, side: l.side}}; }
    if (type === 'wrongAmt' || type === 'journalAmt') {
      const js = J2.filter(x => x.lines.some(l => l.amt >= rs(1000))); if (!js.length) return null;
      const j = pick(r, js), l = pick(r, j.lines.filter(x => x.amt >= rs(1000))), w = misWrite(r, toR(l.amt));
      if (w.amt <= 0 || w.amt === toR(l.amt)) return null;
      return {err: {type, txn: n(j), acc: type === 'wrongAmt' ? l.acc : undefined, amt: rs(w.amt)}, detail: {amt: l.amt, posted: rs(w.amt), kind: w.kind, side: l.side}};
    }
    if (type === 'omitAll' || type === 'reverse') { const j = pick(r, J2); return {err: {type, txn: n(j)}, detail: {}}; }
    if (type === 'wrongAcc') {
      const ps = base.accounts.filter(a => a.acc.startsWith('p:'));
      const cands = J2.flatMap(j => j.lines.filter(l => l.acc.startsWith('p:')).map(l => ({j, l, to: ps.filter(p => p.acc !== l.acc && Math.sign(p.bal || 1) === Math.sign(base.bal(l.acc) || 1))})).filter(x => x.to.length));
      const nom = J2.flatMap(j => j.lines.filter(l => AU.accounts.get(l.acc).expense && !AU.accounts.get(l.acc).direct).map(l => ({j, l, to: ['rent', 'salary', 'electricity', 'advertisement', 'stationery'].filter(a => a !== l.acc).map(a => ({acc: a}))})));
      const c = cands.length ? pick(r, cands) : nom.length ? pick(r, nom) : null; if (!c) return null;
      return {err: {type, txn: n(c.j), acc: c.l.acc, to: pick(r, c.to).acc}, detail: {amt: c.l.amt, side: c.l.side}};
    }
    if (type === 'principle') {
      const assets = J2.filter(j => j.action === 'buyAsset'), exps = J2.filter(j => j.action === 'payExpense' && !AU.accounts.get(j.lines[0].acc).direct);
      if (assets.length && (r() < 0.6 || !exps.length)) { const j = pick(r, assets), l = j.lines.find(x => x.side === 'dr'); return {err: {type, txn: n(j), acc: l.acc, to: 'purchases'}, detail: {amt: l.amt, way: 'asset as goods'}}; }
      if (exps.length) { const j = pick(r, exps), l = j.lines.find(x => x.side === 'dr'); return {err: {type, txn: n(j), acc: l.acc, to: l.acc === 'repairs' ? 'machinery' : 'furniture'}, detail: {amt: l.amt, way: 'expense as asset'}}; }
      return null;
    }
    if (type === 'compensating') {
      if (J2.length < 3) return null;
      const a = pick(r, J2), b = pick(r, J2.filter(x => x !== a)); if (!b) return null;
      const la = a.lines.find(x => x.side === 'dr'), lb = b.lines.find(x => x.side === 'cr'), x = rs(round(Math.min(toR(la.amt), toR(lb.amt)) * between(r, 0.08, 0.2)));
      return {err: {type, parts: [{type: 'wrongAmt', txn: n(a), acc: la.acc, amt: la.amt + x}, {type: 'wrongAmt', txn: n(b), acc: lb.acc, amt: lb.amt + x}]}, detail: {x}};
    }
    if (type === 'tbAmt') {
      const ok = base.tb.rows.map(x => ({x, s: [...String(toR(x.dr || x.cr))]})).filter(o => toR(o.x.dr || o.x.cr) >= 1000 && Number.isInteger(toR(o.x.dr || o.x.cr)) && o.s.some((ch, i) => i < o.s.length - 1 && ch !== o.s[i + 1] && !(i === 0 && o.s[1] === '0')));
      if (!ok.length) return null; const o = pick(r, ok), v = toR(o.x.dr || o.x.cr), w = misWrite(() => 0.1, v);
      if (w.kind !== 'transposed') return null; return {err: {type, acc: o.x.acc, amt: rs(w.amt)}, detail: {right: o.x.dr || o.x.cr, wrong: rs(w.amt)}};
    }
    return null;
  }
  const clean = e => JSON.parse(JSON.stringify(e));   // drop undefined fields (acc of journalAmt)
  function tbCase(level0, seed0) {
    const level = TB_TYPES[level0] ? level0 : 'M', seed = Math.max(1, Math.floor(seed0 || 1)), r = rng(hash(`tbcase|${level}|${seed}`));
    const demo = make({topic: level === 'E' ? 'drcr' : 'tb', level, seed: seed * 7 + 3});
    const base = demo.business.books(), who = pick(r, TRAINEES), types = TB_TYPES[level];
    for (let attemptNo = 0; attemptNo < 12; attemptNo++) {
      const type = weighted(r, types), pl = place(type, base, r, new Set()); if (!pl) continue;
      const err = clean(pl.err); let res;
      try { res = AU.errors.apply(base, err); } catch (e) { continue; }
      if (res.tb.agrees !== AU.errors.TYPES[type].agrees) continue;   // the error must behave as its kind says
      return {id: `tb-${level}-${seed}`, seed, level, who, demo, base, err, r: res, detail: pl.detail};
    }
    return null;
  }

  /* ---------- Rectification Lab: endless sets of errors (Chapter 17) ----------
     rectCase(level, seed): a month's books (with the stock count, so profit is known), then several errors in different
     transactions. Easy: 3 errors found before the trial balance (notes and entries). Medium: 5 errors after the trial balance
     (Suspense A/c). Hard: 7 errors after the trial balance, including compensating errors, with the corrected net profit.
     Every case is proved: the rectifying entries (with Suspense) bring every account back to its correct balance and close
     the Suspense A/c. */
  const RECT_TYPES = {E: {omitAll: 2, omitPost: 2, wrongSide: 2, principle: 2, wrongAcc: 2, journalAmt: 1},
    M: {omitAll: 1, omitPost: 2, wrongSide: 2, wrongAmt: 2, principle: 2, wrongAcc: 2, journalAmt: 1, reverse: 1},
    H: {omitAll: 1, omitPost: 2, wrongSide: 2, wrongAmt: 2, principle: 2, wrongAcc: 2, journalAmt: 1, reverse: 1, compensating: 2}};
  const RECT_N = {E: 3, M: 5, H: 7};
  function rectCase(level0, seed0) {
    const level = RECT_TYPES[level0] ? level0 : 'M', seed = Math.max(1, Math.floor(seed0 || 1)), r = rng(hash(`rect|${level}|${seed}`));
    const stage = level === 'E' ? 1 : 2;
    for (let tries = 0; tries < 6; tries++) {
      const demo = make({topic: 'final', level: level === 'H' ? 'H' : 'M', seed: seed * 5 + 1 + tries * 977}), base = demo.business.books();
      const errs = [], used = new Set(), want = RECT_N[level], w = Object.assign({}, RECT_TYPES[level]), most = level === 'H' ? 2 : 1, count = {};
      for (let k = 0; errs.length < want && k < want * 8; k++) {
        const oneSided = errs.filter(e => AU.rectify.CLASS[e.type].sided === 'one').length, need = oneSided < (stage === 2 ? 2 : 1) && errs.length >= want - (stage === 2 ? 2 : 1);
        const type = need ? pick(r, ['omitPost', 'wrongSide', 'wrongAmt'].filter(t => w[t])) || 'omitPost' : weighted(r, w);
        const pl = place(type, base, r, used); if (!pl) continue;
        const e = clean(pl.err); (e.parts || [e]).forEach(x => used.add(x.txn)); errs.push(e);
        count[type] = (count[type] || 0) + 1; if (count[type] >= most && Object.keys(w).length > 1) delete w[type];   // variety: each kind once (twice in Hard)
      }
      if (errs.length < want) continue;
      const c = rectBuild(base, errs, stage);
      if (!c.proved || (stage === 2 && c.wrong.tb.agrees)) continue;   // after the trial balance there must be a difference to explain
      return Object.assign(c, {id: `rect-${level}-${seed}`, seed, level, who: pick(r, TRAINEES), demo, biz: demo.theme.name});
    }
    return null;
  }
  /** a rectification case from correct books and a list of errors; proved = the rectifying entries restore every balance
      (and close the Suspense A/c after the trial balance) */
  function rectBuild(base, errs, stage) {
    const wrong = AU.errors.apply(base, {type: 'multi', parts: errs});
    const sols = errs.map(e => AU.rectify.solution(base, e, stage));
    const fixed = AU.rectify.apply(wrong, sols.flatMap(x => x.lines), {stage});
    const proved = base.accounts.every(a => (fixed.bal.get(a.acc) || 0) === a.bal) && [...fixed.bal.entries()].every(([acc, v]) => !v || base.ledger[acc]) && fixed.suspense === 0;
    const st = base.statements, effect = sols.reduce((t, x) => t + x.profit, 0);
    return {stage, base, errs, wrong, sols, fixed, proved, npCorrect: st.ready ? st.pl.np : null, npBooks: st.ready ? st.pl.np - effect : null};
  }

  /* ---------- Depreciation Lab: endless problems (Chapter 15) ----------
     depCase(level, seed) → a problem in the same shape as packs/class11.js DEP_CASES (rupees), with whole-rupee answers.
     Easy: one asset, SLM or WDV, bought at the start or during the first year, 3 years, depreciation charged to the asset.
     Medium: a second asset bought later. Hard: a sale with a profit or loss and often the Provision for Depreciation and
     Disposal accounts. */
  const DEP_ASSETS = [['Machinery', 'Machine'], ['Furniture', 'Furniture set'], ['Vehicles', 'Van'], ['Computers', 'Computer system'], ['Plant', 'Plant']];
  const fyMonthDate = (fy, mm, last) => {
    const y = Number(mm) >= 4 ? fy : fy + 1, d = last ? new Date(Date.UTC(y, Number(mm), 0)).getUTCDate() : 1;
    return `${y}-${mm}-${String(d).padStart(2, '0')}`;
  };
  function depCase(level0, seed0) {
    const level = ['E', 'M', 'H'].includes(level0) ? level0 : 'M', seed = Math.max(1, Math.floor(seed0 || 1));
    for (let t = 0; t < 40; t++) {
      const r = rng(hash(`dep|${level}|${seed}|${t}`)), [name, unit] = pick(r, DEP_ASSETS), start = pick(r, [2024, 2025]);
      const method = pick(r, ['SLM', 'WDV']), rate = method === 'SLM' ? pick(r, [10, 15, 20]) : pick(r, [10, 15, 20, 25]);
      const recording = level === 'H' && r() < 0.65 ? 'provision' : 'asset';
      const cost = () => Math.round(between(r, 0.8, 5) * 20) * 10000;
      const items = [{id: 'A', label: `${unit} A`, date: fyMonthDate(start, pick(r, level === 'E' ? ['04', '07', '10', '01'] : ['04', '04', '07', '10'])), cost: cost()}];
      if (level === 'E') {
        items[0].label = unit;
        if (r() < 0.5) Object.assign(items[0], {extra: Math.round(between(r, 0.5, 2) * 5) * 2000, extraWhat: pick(r, ['installation', 'freight and installation', 'carriage'])});
      } else items.push({id: 'B', label: `${unit} B`, date: fyMonthDate(start + (r() < 0.5 ? 0 : 1), pick(r, ['07', '10', '01'])), cost: cost()});
      const sales = [];
      if (level === 'H') {
        const fy = start + (r() < 0.5 ? 1 : 2), sm = pick(r, ['06', '09', '12']);
        const sdate = r() < 0.5 ? fyMonthDate(fy, sm, true) : fyMonthDate(fy, String(Number(sm) % 12 + 1).padStart(2, '0'), false);
        if (sdate <= items[0].date) continue;
        const probe = AU.dep.solve(depSpec({name, method, rate, recording, start, years: 3, items, sales: [{id: 'A', date: sdate, price: 1000}]}));
        const sale = probe.years.flatMap(y => y.sales)[0]; if (!sale) continue;
        let price = Math.round(toR(sale.bookValue) * between(r, 0.75, 1.15) / 1000) * 1000;
        if (price <= 0) continue;
        if (rs(price) === sale.bookValue) price += 1000;
        sales.push({id: 'A', date: sdate, price});
        if (r() < 0.6) {
          const later = ['04', '05', '06', '07', '08', '09', '10', '11', '12', '01', '02', '03'].map(mm => fyMonthDate(fy, mm)).filter(d => d > sdate);
          if (later.length) items.push({id: 'C', label: `${unit} C`, date: pick(r, later), cost: cost()});
        }
      }
      const c = {id: `dep-${level}-${seed}`, who: pick(r, THEMES).name, name, method, rate, recording, start, years: 3, items, sales, seed, level};
      const sol = AU.dep.solve(depSpec(c)), whole = v => v % 100 === 0;
      if (!sol.years.every(y => whole(y.dep) && y.sales.every(s => whole(s.result) && whole(s.bookValue)) && whole(y.bookValue))) continue;   // exam figures are whole rupees
      if (sol.years.some(y => y.dep === 0)) continue;
      return c;
    }
    return null;
  }
  /** a problem (rupees) → the engine's spec (paise; extras added to cost) */
  function depSpec(c) {
    return {name: c.name, method: c.method, rate: c.rate, recording: c.recording, start: c.start, years: c.years,
      items: c.items.map(it => ({id: it.id, label: it.label, date: it.date, cost: rs(it.cost + (it.extra || 0))})),
      sales: (c.sales || []).map(s => ({id: s.id, date: s.date, price: rs(s.price)}))};
  }

  /* ---------- Provisions & Reserves Lab: endless problems (Chapter 16) ----------
     provCase(topic, level, seed) → a problem in the shape of packs/class11.js PR_CASES (rupees), with whole-rupee answers.
     pdd   — Easy: one year, further bad debts, provision charged. Medium: bad debts during the year too, and sometimes the old
             provision is more than needed (excess written back). Hard: three years, the provision carried forward.
     secret — 2 / 3 / 4–5 methods of hiding profit. reserve — general reserve; + a specific reserve; + a second one and a
             reserve fund investment. */
  const MONTHS_FY = ['04', '05', '06', '07', '08', '09', '10', '11', '12', '01', '02', '03'];
  const k1 = (r, a, b) => Math.round(between(r, a, b)) * 1000;
  function pddYear(r, y, level, old) {
    const rate = pick(r, [2, 4, 5, 5, 5, 10]), debtors = k1(r, 60, 400), further = r() < (level === 'E' ? 0.75 : 0.85) ? Math.round(between(r, 1, 12)) * 500 : 0;
    const bdDuring = level === 'E' ? 0 : Math.round(between(r, 5, 80)) * 100, mm = pick(r, MONTHS_FY.slice(0, 11));
    return {debtors, bdDuring, bdDate: bdDuring ? `${Number(mm) >= 4 ? y : y + 1}-${mm}-${pick(r, ['05', '12', '18', '24'])}` : undefined, further, rate};
  }
  function provCase(topic0, level0, seed0) {
    const topic = ['pdd', 'secret', 'reserve'].includes(topic0) ? topic0 : 'pdd', level = ['E', 'M', 'H'].includes(level0) ? level0 : 'M', seed = Math.max(1, Math.floor(seed0 || 1));
    for (let t = 0; t < 40; t++) {
      const r = rng(hash(`prov|${topic}|${level}|${seed}|${t}`)), who = pick(r, THEMES).name, base = {id: `pr-${topic}-${level}-${seed}`, kind: topic, who, seed, level, topic};
      let c;
      if (topic === 'pdd') {
        const start = pick(r, [2023, 2024, 2025]), n = level === 'H' ? 3 : 1, years = [];
        for (let k = 0; k < n; k++) years.push(pddYear(r, start + k, level, 0));
        if (level === 'H' && r() < 0.4) years[2].rate = pick(r, [2, 4, 5, 10].filter(x => x !== years[1].rate));
        const y0 = years[0], need = y0.bdDuring + y0.further + (y0.debtors - y0.further) * y0.rate / 100;
        // Easy: the old provision is smaller than what is needed; Medium: about half the time it is more (write-back)
        const opening = level === 'M' && r() < 0.45 ? Math.round(need * between(r, 1.1, 1.5) / 500) * 500 : Math.max(500, Math.round(need * between(r, 0.2, 0.8) / 500) * 500);
        c = Object.assign(base, {start, opening, years});
      } else if (topic === 'secret') {
        const n = level === 'E' ? 2 : level === 'M' ? 3 : pick(r, [4, 5]);
        const POOL = [
          () => { const [u, p] = pick(r, [[25, 15], [20, 10], [30, 20], [15, 10], [20, 15]]); return {m: 'dep', what: pick(r, ['machinery', 'furniture', 'plant', 'vehicles']), base: Math.round(between(r, 2, 12)) * 20000, used: u, proper: p}; },
          () => { const proper = k1(r, 80, 400); return {m: 'stock', shown: proper - Math.round(between(r, 5, 40)) * 1000, proper}; },
          () => { const [u, p] = pick(r, [[10, 5], [8, 4], [6, 3], [5, 2], [10, 4]]); return {m: 'pdd', base: Math.round(between(r, 5, 40)) * 10000, used: u, proper: p}; },
          () => { const [what, to] = pick(r, [['A new computer', 'Office Expenses A/c'], ['Furniture bought for the shop', 'General Expenses A/c'], ['A new air conditioner', 'Repairs A/c'], ['Addition to the building', 'Repairs and Maintenance A/c']]); return {m: 'capital', what, to, amt: Math.round(between(r, 2, 15)) * 5000}; },
          () => { const proper = k1(r, 40, 200); return {m: 'liab', what: pick(r, ['Creditors', 'Outstanding salary', 'Bills payable']), shown: proper + Math.round(between(r, 2, 20)) * 1000, proper}; },
        ];
        const order = [0, 1, 2, 3, 4].sort(() => r() - 0.5).slice(0, n).sort((a, b) => a - b);
        c = Object.assign(base, {items: order.map(i => POOL[i]())});
      } else {
        const y = pick(r, [2024, 2025]), profit = Math.round(between(r, 10, 80)) * 10000, gp = pick(r, [5, 10, 15, 20, 25]);
        const SPEC = [['Investment Fluctuation Reserve A/c', 'specific reserve created for a fall in the market value of investments'], ['Dividend Equalisation Reserve A/c', 'specific reserve created to keep the dividend steady'],
          ['Workmen Compensation Reserve A/c', 'specific reserve created for claims of injured workers'], ['Reserve for Replacement of Machinery A/c', 'specific reserve created to replace old machinery']];
        const transfers = [{acc: 'General Reserve A/c', pct: gp, why: `${gp}% of net profit transferred to General Reserve`}];
        const sp = SPEC.slice().sort(() => r() - 0.5).slice(0, level === 'E' ? 0 : level === 'M' ? 1 : 2);
        sp.forEach(([acc, why]) => transfers.push({acc, amt: Math.max(5000, Math.round(profit * between(r, 0.03, 0.1) / 5000) * 5000), why}));
        const gr = profit * gp / 100;
        c = Object.assign(base, {y, profit, transfers, invest: level === 'H' && gr >= 5000 ? {amt: Math.max(5000, Math.floor(gr * between(r, 0.4, 1) / 5000) * 5000), date: `${y + 1}-04-01`} : null});
      }
      let sol; try { sol = AU.prov.solveCase(c); } catch (e) { continue; }
      const whole = v => v % 100 === 0;
      if (topic === 'pdd' && !sol.years.every(y => whole(y.newPdd) && y.charge !== 0 && y.bs.net > 0)) continue;
      if (topic === 'pdd' && level === 'E' && sol.years[0].charge < 0) continue;
      if (topic === 'secret' && !sol.rows.every(x => whole(x.hidden) && x.hidden > 0)) continue;
      if (topic === 'reserve' && !(sol.rows.every(x => whole(x.amt)) && sol.left > 0)) continue;
      return c;
    }
    return null;
  }

  /* ---------- a transaction in words, as a textbook states it ---------- */
  function say(t) {
    const p = t.params || {}, R = v => AU.money.format(v, {sym: true}), A = id => AU.accounts.get(id).name, lc = s => s.charAt(0).toLowerCase() + s.slice(1);
    const how = p.mode === 'bank' ? ' by cheque' : p.mode === 'credit' ? '' : ' in cash';
    const disc = p.discount ? ` and allowed a discount of ${R(p.discount)}` : '';
    switch (t.action) {
      case 'capital': return p.mode === 'bank' ? `Owner brought in ${R(p.amount)} as capital, deposited in the bank` : `Owner brought in ${R(p.amount)} in cash as capital`;
      case 'drawCash': return `Owner withdrew ${R(p.amount)}${p.mode === 'bank' ? ' from the bank' : ' in cash'} for personal use`;
      case 'drawGoods': return `Owner took goods costing ${R(p.amount)} for personal use`;
      case 'buyGoods': return p.mode === 'credit' ? `Bought goods worth ${R(p.amount)} on credit from ${p.party}` : `Bought goods for ${R(p.amount)}${how}`;
      case 'sellGoods': return `${p.mode === 'credit' ? `Sold goods on credit to ${p.party} for ${R(p.amount)}` : `Sold goods for ${R(p.amount)}${how}`}${p.cost ? ` (cost ${R(p.cost)})` : ''}`;
      case 'purchaseReturn': return `Returned goods worth ${R(p.amount)} to ${p.party}`;
      case 'salesReturn': return `${p.party} returned goods worth ${R(p.amount)}${p.cost ? ` (cost ${R(p.cost)})` : ''}`;
      case 'buyAsset': return p.mode === 'credit' ? `Bought ${lc(A(p.asset))} worth ${R(p.amount)} on credit from ${p.party}` : `Bought ${lc(A(p.asset))} for ${R(p.amount)}${how}`;
      case 'payExpense': { const w = {electricity: 'the electricity bill', telephone: 'the telephone bill', insurance: 'the insurance premium', generalExpenses: 'general expenses', interestOnLoan: 'interest on the loan'}[p.expense];
        if (p.expense === 'advertisement' || p.expense === 'stationery') return `Paid ${R(p.amount)}${how} for ${lc(A(p.expense))}`;
        return `Paid ${w || A(p.expense).toLowerCase()} of ${R(p.amount)}${how}`; }
      case 'receiveIncome': return `Received ${lc(A(p.income).replace(' Received', ''))} of ${R(p.amount)}${p.mode === 'bank' ? ' by cheque' : ' in cash'}`;
      case 'receiveFromDebtor': return `Received ${R(p.amount)}${p.mode === 'bank' ? ' by cheque' : ' in cash'} from ${p.party}${disc}`;
      case 'payCreditor': return `Paid ${R(p.amount)}${how} to ${p.party}${p.discount ? ` and received a discount of ${R(p.discount)}` : ''}`;
      case 'takeLoan': return `Took a loan of ${R(p.amount)} from the bank${p.mode === 'cash' ? ', received in cash' : ''}`;
      case 'repayLoan': return `Repaid ${R(p.amount)} of the bank loan${how}`;
      case 'payInterest': return `Paid interest on the loan ${R(p.amount)}${how}`;
      case 'deposit': return `Deposited ${R(p.amount)} cash into the bank`;
      case 'withdraw': return `Withdrew ${R(p.amount)} from the bank for office use`;
      case 'closingStock': return `Counted the goods on hand: ${R(p.amount)} at cost`;
      case 'chargeDepreciation': return `Charged depreciation of ${R(p.amount)} on ${lc(A(p.asset))}`;
      case 'sellAsset': return `Sold old ${lc(A(p.asset))} for ${R(p.amount)}${how}`;
      case 'writeOffBadDebt': return `${p.party} could not pay; ${R(p.amount)} written off as bad debt`;
      case 'recoverBadDebt': return `Recovered ${R(p.amount)}${how} from a debt written off earlier`;
      default: return t.action;
    }
  }
  /** an Accounting-equation story: a fresh business of one theme, each step in words (Easy ≈ 8 steps, Medium ≈ 17, Hard ≈ 32) */
  function story(spec) {
    const d = make({topic: 'equation', level: spec.level || 'E', seed: spec.seed || 1, theme: spec.theme || null});
    return {theme: d.theme, level: d.level, seed: d.spec.seed, title: d.title, items: d.txns.map(t => Object.assign({text: say(t)}, t))};
  }

  /* ---------- GST Lab: endless months (Chapter 12) ----------
     gstCase(level, seed) → a problem in the shape of packs/class11.js GST_CASES (rupees) with its own row texts.
     Easy: all intra-State (purchase, sale, an expense). Medium: intra- and inter-State, an asset. Hard: trade discount, both
     returns, drawings and free samples (ITC reversed), sometimes a UT without legislature (UTGST). Whole-rupee taxes. */
  const GST_FIRMS = ['Arun Traders', 'Balaji Stores', 'Chopra & Co.', 'Deccan Supplies', 'Eastern Agencies', 'Fortune Distributors', 'Ganesh Enterprises', 'Hindustan Wholesale',
    'Indus Mart', 'Jain Brothers', 'Kaveri Agencies', 'Laxmi Stores', 'Metro Suppliers', 'Nandi & Sons', 'Orbit Traders', 'Pearl Agencies'];
  const MONTHS = [['04', 'April', 30], ['05', 'May', 31], ['06', 'June', 30], ['07', 'July', 31], ['08', 'August', 31]];
  function gstCase(level0, seed0) {
    const level = ['E', 'M', 'H'].includes(level0) ? level0 : 'M', seed = Math.max(1, Math.floor(seed0 || 1)), PL = AU.packs.class11.GST_PLACES;
    const R = v => '₹' + AU.money.format(AU.money.rs(v));
    for (let t = 0; t < 40; t++) {
      const r = rng(hash(`gst|${level}|${seed}|${t}`));
      const homes = PL.filter(x => x[2] !== 'U' || level === 'H'), home = pick(r, level === 'H' && r() < 0.2 ? PL.filter(x => x[2] === 'U') : homes.filter(x => x[2] !== 'U'));
      const local = PL.filter(x => x[1] === home[1]), away = PL.filter(x => x[1] !== home[1]);
      const where = p => `${p[0]}${p[0] === p[1] ? '' : ` (${p[1]})`}`;
      const firms = GST_FIRMS.slice().sort(() => r() - 0.5);
      const [mm, mon, last] = pick(r, MONTHS), days = [];
      const n = level === 'E' ? 3 + Math.floor(r() * 2) : level === 'M' ? 5 + Math.floor(r() * 2) : 8 + Math.floor(r() * 2);
      for (let i = 0; i < n; i++) days.push(2 + Math.floor((last - 4) * (i + r() * 0.8) / n));
      const date = i => `2026-${mm}-${String(days[i]).padStart(2, '0')}`;
      const rate = (td) => (td ? 18 : pick(r, level === 'H' ? [18, 18, 18, 5, 40] : [18, 18, 18, 5]));
      const plan = level === 'E' ? ['buyL', 'sellL', 'exp', ...(n > 3 ? ['cash'] : [])]
        : level === 'M' ? ['buyA', 'buyL', 'sellA', 'sellL', 'exp', ...(n > 5 ? ['asset'] : [])]
        : ['buyTD', 'buyA', 'pret', 'sellA', 'sellL', 'sret', 'assetA', 'draw', 'samp', 'exp'].slice(0, n);
      const rows = [], bought = []; let fi = 0, i = 0;
      for (const k of plan) {
        const d = date(i++), L = pick(r, local), A = pick(r, away);
        if (k === 'buyL' || k === 'buyA' || k === 'buyTD') {
          const p = k === 'buyA' ? A : L, inter = k === 'buyA', party = firms[fi++], td = k === 'buyTD' ? pick(r, [5, 10, 15, 20]) : 0, rt = rate(td);
          const list = td ? Math.round(between(r, 5, 30)) * 10000 : Math.round(between(r, 50, 400)) * 1000;
          bought.push({party, inter, rt, net: td ? list * (100 - td) / 100 : list});
          rows.push({date: d, kind: 'purchase', party, inter, rate: rt, ...(td ? {list, td} : {amount: list}),
            text: `Purchased goods from ${party}, ${where(p)}${td ? `, list price ${R(list)} at ${td}% trade discount,` : ` for ${R(list)}`} on credit (GST ${rt}%)`});
        } else if (k === 'sellL' || k === 'sellA') {
          const p = k === 'sellA' ? A : L, party = firms[fi++], rt = rate(0), amt = Math.round(between(r, 60, 500)) * 1000;
          rows.push({date: d, kind: 'sale', party, inter: k === 'sellA', rate: rt, amount: amt, text: `Sold goods to ${party}, ${where(p)} for ${R(amt)} on credit (GST ${rt}%)`});
        } else if (k === 'cash') {
          const rt = rate(0), amt = Math.round(between(r, 10, 80)) * 1000;
          rows.push({date: d, kind: 'sale', mode: 'cash', rate: rt, amount: amt, text: `Sold goods for cash ${R(amt)} (GST ${rt}%)`});
        } else if (k === 'exp') {
          const [acc, what] = pick(r, [['Rent A/c', 'rent of the shop'], ['Advertisement A/c', 'an advertisement bill'], ['Repairs A/c', 'a repair bill'], ['Telephone A/c', 'the telephone bill'], ['Carriage Outward A/c', 'freight on sales (courier)']]);
          const inter = level !== 'E' && r() < 0.25, p = inter ? A : L, amt = Math.round(between(r, 5, 50)) * 1000;
          rows.push({date: d, kind: 'expense', acc, mode: 'bank', inter, rate: 18, amount: amt, text: `Paid ${what} ${R(amt)} by cheque — the supplier is in ${where(p)} (GST 18%)`});
        } else if (k === 'asset' || k === 'assetA') {
          const [acc, what] = pick(r, [['Furniture A/c', 'office furniture'], ['Computer A/c', 'a computer'], ['Machinery A/c', 'a machine']]), inter = k === 'assetA', p = inter ? A : L;
          const amt = Math.round(between(r, 4, 20)) * 5000;
          rows.push({date: d, kind: 'asset', acc, mode: 'bank', inter, rate: 18, amount: amt, text: `Bought ${what} from a dealer in ${where(p)} for ${R(amt)}, paid by cheque (GST 18%)`});
        } else if (k === 'pret') {
          const b = bought[bought.length - 1]; if (!b) continue; const amt = Math.max(1000, Math.floor(b.net * between(r, 0.05, 0.2) / 1000) * 1000);
          rows.push({date: d, kind: 'purchaseReturn', party: b.party, inter: b.inter, rate: b.rt, amount: amt, text: `Returned goods (net value) ${R(amt)} to ${b.party}`});
        } else if (k === 'sret') {
          const s0 = rows.filter(x => x.kind === 'sale' && x.party).pop(); if (!s0) continue; const amt = Math.max(1000, Math.floor(s0.amount * between(r, 0.05, 0.2) / 1000) * 1000);
          rows.push({date: d, kind: 'salesReturn', party: s0.party, inter: s0.inter, rate: s0.rate, amount: amt, text: `${s0.party} returned goods of net value ${R(amt)}`});
        } else if (k === 'draw' || k === 'samp') {
          const b = bought.find(x => !x.inter) || bought[0]; if (!b) continue; const amt = Math.max(1000, Math.floor(b.net * between(r, 0.02, 0.06) / 1000) * 1000);
          rows.push({date: d, kind: k === 'draw' ? 'drawings' : 'samples', inter: b.inter, rate: b.rt, amount: amt,
            text: `${k === 'draw' ? 'The proprietor took goods' : 'Goods'} costing ${R(amt)}${k === 'draw' ? ' for personal use' : ' were distributed as free samples'} — bought from ${b.party} (GST ${b.rt}%), ITC already claimed`});
        }
      }
      const c = {id: `gst-${level}-${seed}`, kind: 'month', who: `${pick(r, THEMES).name}, ${where(home)}`, month: `${mon} 2026`, end: `2026-${mm}-${last}`, utgst: home[2] === 'U', rows, seed, level};
      let sol; try { sol = AU.gst.solveCase(c); } catch (e) { continue; }
      if (sol.rows.some(x => x.total % 100 || ['C', 'S', 'I'].some(k => x.tax[k] % 100))) continue;   // whole rupees
      if (level !== 'E' && !sol.output.I && !sol.input.I) continue;
      return c;
    }
    return null;
  }

  /* ---------- BRS Lab: endless problems (Chapter 13) ----------
     brsItem(r, ctx, kind, partial) → one item in the pack's shape (rupees) with its sentence.
     brsCase(level, seed) → a problem like packs/class11.js BRS_CASES. Easy: from a favourable cash book, timing items only.
     Medium: from either book, sometimes an overdraft, a part-cleared cheque, one cash book error. Hard (by seed): many errors by the
     firm and the bank · an amended cash book first · extracts of both books to tick (sometimes with last month's cheque).
     brsExtract(level, seed, theme) → extracts of the cash book and the pass book of a themed business (for ticking). */
  const ORD = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const BR = v => '₹' + AU.money.format(AU.money.rs(v));
  const amtR = (r, lo, hi, step) => Math.max(step, Math.round(between(r, lo, hi) / step) * step);
  const STANDING = [['insurance premium', 'Insurance Premium A/c'], ['electricity bill', 'Electricity A/c'], ['telephone bill', 'Telephone A/c'], ['rent', 'Rent A/c'], ['loan instalment', 'Loan A/c']];
  function brsItem(r, ctx, kind, partial) {
    const D = ctx.D, mon = ctx.mon, cu = pick(r, ctx.th.customers), su = pick(r, ctx.th.suppliers), s = ctx.scale || 1;
    const big = () => amtR(r, 3000 * s, 30000 * s, 100), small = () => amtR(r, 100, 900, 10), mid = () => amtR(r, 800 * s, 9000 * s, 100);
    switch (kind) {
      case 'unpresented': {
        if (partial) { const of = big() + 5000, done = amtR(r, of * 0.25, of * 0.7, 100); return {kind, of, done, text: `Cheques of ${BR(of)} were issued in ${mon}, of which ${BR(done)} were presented for payment before ${D}.`}; }
        const amt = big(); return {kind, amt, text: pick(r, [`Cheques issued ${BR(amt)} had not been presented for payment till ${D}.`, `A cheque of ${BR(amt)} issued to ${su} was not presented to the bank till ${D}.`])};
      }
      case 'uncollected': {
        if (partial) { const of = big() + 5000, done = amtR(r, of * 0.3, of * 0.75, 100); return {kind, of, done, text: `Cheques of ${BR(of)} were deposited in ${mon}, but only ${BR(done)} were credited by the bank before ${D}.`}; }
        const amt = big(); return {kind, amt, text: pick(r, [`Cheques deposited ${BR(amt)} had not been collected by the bank till ${D}.`, `A cheque of ${BR(amt)} received from ${cu} and deposited on the last day was not credited by the bank till ${D}.`])};
      }
      case 'charges': { const amt = small(); return {kind, amt, text: pick(r, [`Bank charges of ${BR(amt)} were debited by the bank.`, `The bank debited ${BR(amt)} as charges; not entered in the cash book.`])}; }
      case 'interestOD': { const amt = amtR(r, 500, 4000, 50); return {kind, amt, text: `Interest on overdraft ${BR(amt)} was debited in the pass book only.`}; }
      case 'standing': { const [what, acc] = pick(r, STANDING), amt = mid(); return {kind, amt, acc, text: `The bank paid the ${what} of ${BR(amt)} under standing instructions; not recorded in the cash book.`}; }
      case 'dishonour': { const amt = mid(); return {kind, amt, party: cu, text: `A cheque of ${BR(amt)} received from ${cu} and deposited was dishonoured; no entry in the cash book.`}; }
      case 'interestCr': { const amt = amtR(r, 200, 2500, 10); return {kind, amt, text: pick(r, [`Interest of ${BR(amt)} was credited by the bank.`, `The bank allowed interest ${BR(amt)}; not entered in the cash book.`])}; }
      case 'dividend': { const amt = amtR(r, 500, 5000, 50); return {kind, amt, text: `Dividend of ${BR(amt)} collected by the bank was not entered in the cash book.`}; }
      case 'billCollected': { const amt = mid(); return {kind, amt, text: `A bill receivable of ${BR(amt)} was collected by the bank directly.`}; }
      case 'directDeposit': { const amt = mid(); return {kind, amt, party: cu, text: `${cu} deposited ${BR(amt)} directly into the firm’s bank account.`}; }
      case 'drUnder': { const amt = amtR(r, 100, 2000, 100); return {kind, amt, text: `The debit (receipts) side of the bank column was cast short by ${BR(amt)}.`}; }
      case 'drOver': { const amt = amtR(r, 100, 2000, 100); return {kind, amt, text: `The receipts (debit) side of the bank column was overcast by ${BR(amt)}.`}; }
      case 'crUnder': { const amt = amtR(r, 100, 2000, 100); return {kind, amt, text: `The payments (credit) side of the bank column was undercast by ${BR(amt)}.`}; }
      case 'crOver': { const amt = amtR(r, 100, 2000, 100); return {kind, amt, text: `The credit side of the bank column was overcast by ${BR(amt)}.`}; }
      case 'cashCol': { const amt = mid(); return {kind, amt, party: cu, text: `A cheque of ${BR(amt)} received from ${cu} was entered in the cash column but was deposited into the bank.`}; }
      case 'recOmit': { const amt = mid(); return {kind, amt, party: cu, text: `A cheque of ${BR(amt)} from ${cu} was deposited and collected, but not recorded in the cash book.`}; }
      case 'payOmit': { const amt = mid(); return {kind, amt, party: su, text: `A cheque of ${BR(amt)} issued to ${su} was presented and paid, but not recorded in the cash book.`}; }
      case 'payWrong': case 'recWrong': {
        // a transposition (3,400 ↔ 4,300) or a slip of a round amount
        let actual = amtR(r, 1100, 9800, 100), digits = String(actual), recorded;
        if (digits[0] !== digits[1] && r() < 0.6) recorded = Number(digits[1] + digits[0] + digits.slice(2)); else recorded = actual + pick(r, [-1, 1]) * amtR(r, 100, 900, 100);
        if (recorded <= 0 || recorded === actual) recorded = actual + 900;
        const who = kind === 'payWrong' ? `issued to ${su}` : `received from ${cu}`;
        return {kind, actual, recorded, party: kind === 'payWrong' ? su : cu, text: `A cheque of ${BR(actual)} ${who} was entered in the cash book as ${BR(recorded)}.`};
      }
      case 'bankWrongCr': { const amt = amtR(r, 500, 5000, 100); return {kind, amt, text: `The bank wrongly credited the firm with ${BR(amt)} belonging to another customer.`}; }
      case 'bankWrongDr': { const amt = amtR(r, 500, 5000, 100); return {kind, amt, text: `The bank wrongly debited the firm’s account with ${BR(amt)} (a cheque of another customer).`}; }
      case 'bankTwice': { const amt = amtR(r, 500, 6000, 100); return {kind, amt, text: `A cheque of ${BR(amt)} issued by the firm was debited twice in the pass book.`}; }
    }
    throw new Error('brsItem: ' + kind);
  }
  const BRS_TB = ['charges', 'interestCr', 'directDeposit', 'standing', 'dividend', 'billCollected', 'dishonour'];
  const BRS_EF = ['drUnder', 'drOver', 'crUnder', 'crOver', 'cashCol', 'payWrong', 'recWrong', 'recOmit', 'payOmit'];
  const BRS_EB = ['bankWrongCr', 'bankWrongDr', 'bankTwice'];
  function brsCtx(r, theme) {
    const th = theme ? themeOf({theme}) : pick(r, THEMES), [mm, mon, last] = pick(r, MONTHS);
    return {th, mm, mon, last, date: `2026-${mm}-${last}`, D: `${ORD(last)} ${mon}`, scale: Math.min(2, Math.max(1, th.scale || 1))};
  }
  function brsCase(level0, seed0) {
    const level = ['E', 'M', 'H'].includes(level0) ? level0 : 'M', seed = Math.max(1, Math.floor(seed0 || 1));
    const variant = level === 'H' ? ['errors', 'amend', 'extract'][(seed - 1) % 3] : 'plain';
    if (variant === 'extract') { const x = brsExtract('H', seed); return x && Object.assign(x, {id: `brs-H-${seed}`, level, seed}); }
    for (let t = 0; t < 40; t++) {
      const r = rng(hash(`brs|${level}|${seed}|${t}`)), ctx = brsCtx(r);
      const from = level === 'E' || variant === 'amend' ? 'cb' : r() < 0.5 ? 'cb' : 'pb';
      const od = level !== 'E' && r() < (variant === 'errors' ? 0.45 : 0.35);
      const bal = (od ? -1 : 1) * amtR(r, 8000 * ctx.scale, 60000 * ctx.scale, 50);
      const shuffled = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
      let kinds, partial = {};
      if (level === 'E') kinds = ['unpresented', 'uncollected', ...shuffled(['charges', 'interestCr', 'directDeposit', 'standing']).slice(0, 2 + Math.floor(r() * 2))];
      else if (variant === 'plain') { kinds = ['unpresented', 'uncollected', ...shuffled(BRS_TB.concat(od ? ['interestOD'] : [])).slice(0, 3), pick(r, BRS_EF)]; partial[r() < 0.5 ? 'unpresented' : 'uncollected'] = true; }
      else if (variant === 'errors') { kinds = ['unpresented', 'uncollected', ...shuffled(BRS_TB).slice(0, 2), ...shuffled(BRS_EF).slice(0, 2), pick(r, BRS_EB)]; if (od) kinds.splice(2, 0, 'interestOD'); partial = {unpresented: r() < 0.6, uncollected: r() < 0.6}; }
      else { kinds = [...shuffled(BRS_TB.concat(od ? ['interestOD'] : [])).slice(0, 3), pick(r, BRS_EF), 'unpresented', 'uncollected', ...(r() < 0.5 ? [pick(r, BRS_EB)] : [])]; }
      const items = kinds.map(k => brsItem(r, ctx, k, partial[k]));
      const c = {id: `brs-${level}-${seed}`, kind: 'brs', who: `${ctx.th.name}`, date: ctx.date, from, bal, items, level, seed, ...(variant === 'amend' ? {amend: true} : {})};
      let sol; try { sol = AU.brs.solveCase(c); } catch (e) { continue; }
      if (!sol.result || (variant === 'amend' && !sol.amendedClose)) continue;
      if (level === 'E' && sol.result < 0) continue;
      return c;
    }
    return null;
  }
  function brsExtract(level0, seed0, theme) {
    const level = ['E', 'M', 'H'].includes(level0) ? level0 : 'M', seed = Math.max(1, Math.floor(seed0 || 1));
    for (let t = 0; t < 40; t++) {
      const r = rng(hash(`brsx|${level}|${seed}|${theme || ''}|${t}`)), ctx = brsCtx(r, theme), s = ctx.scale, last = ctx.last, mm = ctx.mm;
      const day = d => `2026-${mm}-${String(Math.min(last, d)).padStart(2, '0')}`;
      const open = amtR(r, 15000 * s, 60000 * s, 100), cbRows = [], pbRows = [];
      const nR = level === 'E' ? 3 : 4, nP = level === 'E' ? 3 : 4, cus = ctx.th.customers, sups = ctx.th.suppliers;
      let chq = 100 + Math.floor(r() * 8) * 100;
      // receipts: spread over the month; the last one (two at Hard) deposited in the last 3 days, not yet collected
      const late = level === 'H' ? 2 : 1;
      for (let i = 0; i < nR; i++) {
        const isLate = i >= nR - late, d = isLate ? last - Math.floor(r() * 3) : 2 + Math.floor((last - 8) * (i + r() * 0.7) / nR), who = cus[i % cus.length], amt = amtR(r, 2000 * s, 25000 * s, 100), ref = 'r' + i;
        cbRows.push({date: day(d), side: 'dr', p: `To ${who}`, amt, ref});
        if (!isLate) pbRows.push({date: day(d + 1 + Math.floor(r() * 2)), p: `${who}${/s$/.test(who) ? '’' : '’s'} cheque`, dep: amt, ref, _d: d});
      }
      for (let i = 0; i < nP; i++) {
        const isLate = i === nP - 1, d = isLate ? last - 2 - Math.floor(r() * 3) : 1 + Math.floor((last - 10) * (i + r() * 0.7) / nP), amt = amtR(r, 1500 * s, 20000 * s, 100);
        const [who] = i === 0 && r() < 0.5 ? [pick(r, ['Rent', 'Salaries', 'Electricity'])] : [sups[i % sups.length]];
        chq += 1; cbRows.push({date: day(d), side: 'cr', p: `By ${who} (chq ${chq})`, amt, ref: String(chq)});
        if (!isLate) pbRows.push({date: day(d + 2 + Math.floor(r() * 2)), p: `Cheque no. ${chq}`, wd: amt, ref: String(chq)});
      }
      // bank-only items
      const extra = level === 'E' ? 2 : 3, kinds = ['charges', 'interestCr', 'directDeposit', 'standing', ...(level === 'H' ? ['dishonour'] : [])].sort(() => r() - 0.5).slice(0, extra);
      kinds.forEach(k => {
        if (k === 'charges') pbRows.push({date: day(last - Math.floor(r() * 2)), p: 'Bank charges', wd: amtR(r, 50, 600, 10), kind: k});
        if (k === 'interestCr') pbRows.push({date: day(last), p: 'Interest credited', dep: amtR(r, 100, 900, 10), kind: k});
        if (k === 'directDeposit') { const who = pick(r, cus); pbRows.push({date: day(10 + Math.floor(r() * (last - 14))), p: `Direct deposit by ${who} (NEFT)`, dep: amtR(r, 1000 * s, 9000 * s, 100), kind: k, party: who}); }
        if (k === 'standing') { const [what, acc] = pick(r, STANDING); pbRows.push({date: day(5 + Math.floor(r() * (last - 8))), p: `${what.charAt(0).toUpperCase() + what.slice(1)} (standing instruction)`, wd: amtR(r, 1000 * s, 8000 * s, 100), kind: k, acc}); }
        if (k === 'dishonour') { const dep = pbRows.find(x => x.dep && x.ref && x.ref[0] === 'r'); if (dep) { const who = dep.p.replace(/’s? cheque$/, ''); pbRows.push({date: day(Number(dep.date.slice(8)) + 2), p: `${who}${/s$/.test(who) ? '’' : '’s'} cheque returned unpaid`, wd: dep.dep, kind: k, party: who}); } }
      });
      const prior = [];
      let pbOpen = open;
      if (level === 'H' && r() < 0.6) { const amt = amtR(r, 1500 * s, 9000 * s, 100), ref = String(chq - nP); prior.push({ref, kind: 'unpresented', amt, p: `Cheque no. ${ref} issued last month`}); pbOpen = open + amt; pbRows.push({date: day(2 + Math.floor(r() * 4)), p: `Cheque no. ${ref}`, wd: amt, ref}); }
      pbRows.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)); pbRows.forEach(x => { delete x._d; });
      cbRows.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
      const c = {id: `brsx-${level}-${seed}`, kind: 'extract', who: ctx.th.name, theme: ctx.th.id, date: ctx.date, month: `${ctx.mon} 2026`, cb: {open, rows: cbRows}, pb: {open: pbOpen, rows: pbRows}, ...(prior.length ? {prior} : {})};
      let sol; try { sol = AU.brs.solveCase(c); } catch (e) { continue; }
      let run = pbOpen, low = Infinity; pbRows.forEach(x => { run += (x.dep || 0) - (x.wd || 0); low = Math.min(low, run); });
      if (low < 0 || sol.cbClose <= 0) continue;
      return c;
    }
    return null;
  }

  /* ---------- Adjustments Lab: endless problems (Chapter 19) ----------
     adjCase(level, seed) → a problem like packs/class11.js ADJ_CASES (rupees): a trial balance that agrees (capital is the balancing
     figure) and the adjustments below it. Easy: closing stock, outstanding, prepaid, depreciation. Medium: + accrued / advance income,
     further bad debts and a provision, interest on a loan. Hard: + provision for discount, depreciation on an addition, fire, goods taken
     or given away, interest on capital and drawings, manager's commission. Every answer in whole rupees, gross and net profit positive. */
  const ADJ_PROPS = ['Mr. Arun Kumar', 'Ms. Priya Nair', 'Mr. Rahul Verma', 'Ms. Kavya Iyer', 'Mr. Imran Khan', 'Ms. Sneha Patil', 'Mr. Joseph Thomas', 'Ms. Anjali Rao', 'Mr. Harish Gowda', 'Ms. Farah Sheikh'];
  function adjCase(level0, seed0) {
    const level = ['E', 'M', 'H'].includes(level0) ? level0 : 'M', seed = Math.max(1, Math.floor(seed0 || 1));
    const R = v => '₹' + AU.money.format(AU.money.rs(v));
    for (let t = 0; t < 300; t++) {
      const r = rng(hash(`adj|${level}|${seed}|${t}`)), th = pick(r, THEMES), k = 1000;
      const K = (lo, hi) => Math.round(between(r, lo, hi)) * k, H = (lo, hi) => Math.round(between(r, lo, hi)) * 100;
      const shuffled = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
      const tb = [], adj = [], add = (name, amt, cls, tbName) => { tb.push(Object.assign({name, amt, cls}, tbName ? {tb: tbName} : {})); return amt; };
      const os = add('Opening Stock', K(30, 80), 'os'), pur = add('Purchases', K(200, 400), 'pur');
      const sret = level !== 'E' ? add('Sales Return', K(3, 9), 'sret') : 0;
      add('Wages', K(15, 35), 'dexp'); add(pick(r, ['Carriage Inwards', 'Freight Inwards']), H(30, 80), 'dexp');
      const iexp = shuffled([['Salaries', 36, 60], ['Rent', 12, 24], ['Insurance', 4, 9], ['Advertisement', 5, 12], ['General Expenses', 4, 9], ['Repairs', 2, 6], ['Office Expenses', 4, 8], ['Printing & Stationery', 2, 5]]).slice(0, level === 'E' ? 4 : 5);
      if (!iexp.some(x => x[0] === 'Salaries')) iexp[0] = ['Salaries', 36, 60];
      iexp.forEach(([n, lo, hi]) => add(n, H(lo * 10, hi * 10), 'iexp'));
      const loan = level !== 'E' ? K(4, 8) * 10 : 0, loanRate = pick(r, [10, 12]), loanMonths = pick(r, [6, 9, 3]);
      const paidInt = loan ? Math.round(loan * loanRate / 100 * loanMonths / 12 * pick(r, [0.5, 0.5, 0]) / 100) * 100 : 0;
      if (paidInt) add('Interest on Loan', paidInt, 'iexp');
      const bd = level !== 'E' ? add('Bad Debts', H(10, 40), 'bd') : 0;
      const fas = shuffled([['Machinery', 80, 160], ['Furniture', 20, 50], ['Building', 150, 300], ['Computers', 30, 60]]).slice(0, 2);
      fas.forEach(([n, lo, hi]) => add(n, K(lo, hi), 'fa'));
      const debtors = add('Debtors', K(50, 120), 'debtors');
      add('Cash at Bank', H(150, 500), 'ca'); add('Cash in Hand', H(30, 150), 'ca');
      const drw = add('Drawings', K(18, 36), 'drw');
      const sales = add('Sales', Math.round((os + pur) * between(r, 1.15, 1.45) / k) * k, 'sales');
      if (level !== 'E') add('Purchases Return', K(2, 8), 'pret');
      const incs = [...shuffled([['Commission Received', 3, 9], ['Rent Received', 6, 18]]).slice(0, level === 'E' ? 1 : 2), ...(r() < 0.5 ? [['Discount Received', 2, 5]] : [])];
      incs.forEach(([n, lo, hi]) => add(n, H(lo * 10, hi * 10), 'inc'));
      add('Creditors', K(30, 70), 'liab'); if (r() < 0.5) add('Bills Payable', K(8, 20), 'liab');
      if (loan) add(`${loanRate}% Loan`, loan, 'loan', `${loanRate}% Loan (taken on ${['1-7-2025', '1-10-2025', '1-1-2026'][[9, 6, 3].indexOf(loanMonths)]})`);
      const oldP = level !== 'E' && r() < 0.7 ? add('Provision for Doubtful Debts', H(20, 60), 'pdd') : 0;
      const dr = tb.filter(x => ['os', 'pur', 'sret', 'dexp', 'iexp', 'bd', 'fa', 'debtors', 'ca', 'drw'].includes(x.cls)).reduce((s, x) => s + x.amt, 0);
      const cr = tb.filter(x => ['pret', 'sales', 'inc', 'liab', 'loan', 'pdd'].includes(x.cls)).reduce((s, x) => s + x.amt, 0);
      if (dr - cr < 50000) continue;
      const cap = dr - cr; tb.push({name: 'Capital', amt: cap, cls: 'cap'});
      const iex = tb.filter(x => x.cls === 'iexp' && x.name !== 'Interest on Loan'), dex = tb.filter(x => x.cls === 'dexp'), inc = tb.filter(x => x.cls === 'inc' && x.name !== 'Discount Received');
      const lc1 = n => n.charAt(0) + n.slice(1).toLowerCase();
      const A = (o, text) => adj.push(Object.assign(o, {text}));
      const cs = Math.round(os * between(r, 0.8, 1.3) / k) * k; A({t: 'cstock', amt: cs}, `Closing stock ${R(cs)}.`);
      const outE = shuffled(level === 'H' ? [dex[0], iex.find(x => x.name === 'Salaries')] : [dex[0], ...iex.filter(x => x.name !== 'Insurance')]).slice(0, level === 'E' ? 1 : 2);
      outE.forEach(x => { const a = Math.max(500, Math.round(x.amt / pick(r, [10, 12, 8]) / 100) * 100); A({t: 'out', item: x.name, amt: a}, `${x.name} outstanding ${R(a)}.`); });
      const preX = iex.find(x => ['Insurance', 'Rent', 'Advertisement'].includes(x.name) && !outE.includes(x));
      if (preX) { const a = Math.max(300, Math.round(preX.amt * pick(r, [0.25, 0.2, 1 / 6]) / 100) * 100); A({t: 'pre', item: preX.name, amt: a}, `${preX.name} prepaid ${R(a)}.`); }
      if (level !== 'E' || r() < 0.5) { const x = inc[0]; const a = Math.round(x.amt * between(r, 0.1, 0.3) / 100) * 100 || 500; A({t: 'acc', item: x.name, amt: a}, `${x.name.replace(' Received', '')} accrued but not received ${R(a)}.`); }
      if (level !== 'E' && inc[1]) { const x = inc[1]; const a = Math.round(x.amt * between(r, 0.1, 0.25) / 100) * 100 || 500; A({t: 'adv', item: x.name, amt: a}, `${lc1(x.name)} includes ${R(a)} received in advance for the next year.`); }
      fas.forEach(([n], i) => {
        const rate = n === 'Building' ? pick(r, [2.5, 5]) : pick(r, [10, 10, 15, 5, 20]), cost = tb.find(x => x.name === n).amt;
        if (level === 'H' && i === 0) { const ad = Math.round(cost * between(r, 0.15, 0.3) / 10000) * 10000 || 10000, m = pick(r, [6, 3, 9]), when = {6: '1st October, 2025', 3: '1st January, 2026', 9: '1st July, 2025'}[m];
          A({t: 'dep', item: n, rate, add: {amt: ad, months: m}}, `Depreciate ${n.toLowerCase()} @${rate}% p.a.; the ${n.toLowerCase()} include ${R(ad)} bought on ${when}.`); }
        else A({t: 'dep', item: n, rate}, `Depreciate ${n.toLowerCase()} @${rate}%.`);
      });
      if (loan) A({t: 'intloan', item: `${loanRate}% Loan`, rate: loanRate, months: loanMonths}, 'Provide interest on the loan for the period.');
      if (level !== 'E') {
        const fbd = K(1, 4); A({t: 'fbd', amt: fbd}, `Further bad debts ${R(fbd)}.`);
        const p = pick(r, [5, 4, 2.5, 5]); A({t: 'pdd', pct: p}, `${oldP ? 'Maintain' : 'Create'} a provision for doubtful debts @${p}% on debtors.`);
      }
      if (level === 'H') {
        const pd = pick(r, [2, 2, 1]); A({t: 'pdisc', pct: pd}, `Create a provision for discount on debtors @${pd}%.`);
        const extras = shuffled(['fire', 'own', 'samples', 'staff']).slice(0, 2);
        extras.forEach(e => {
          if (e === 'fire') { const c = K(5, 20), cl = r() < 0.25 ? 0 : Math.round(c * between(r, 0.4, 0.9) / k) * k; A({t: 'fire', cost: c, claim: cl}, `Goods costing ${R(c)} were destroyed by fire; ${cl ? `the insurance company admitted a claim of ${R(cl)}.` : 'the goods were not insured.'}`); }
          if (e === 'own') { const a = H(10, 60); A({t: 'own', amt: a}, `Goods costing ${R(a)} were taken by the proprietor for personal use.`); }
          if (e === 'samples') { const a = H(10, 40); A({t: 'samples', amt: a, as: 'Advertisement'}, `Goods costing ${R(a)} were distributed as free samples.`); }
          if (e === 'staff') { const a = H(10, 30); A({t: 'samples', amt: a, as: 'Staff Welfare'}, `Goods costing ${R(a)} were given to the staff as staff welfare.`); }
        });
        const ic = pick(r, [5, 6, 8]); A({t: 'intcap', pct: ic}, `Allow interest on capital @${ic}% p.a.`);
        const idp = pick(r, [6, 8, 10]); A({t: 'intdrw', pct: idp, months: 6}, `Charge interest on drawings @${idp}% p.a. (drawings made evenly during the year).`);
        const mp = pick(r, [5, 10]), basis = pick(r, ['after', 'before']); A({t: 'mgr', pct: mp, basis}, `The manager is entitled to a commission of ${mp}% on net profit ${basis} charging such commission.`);
      }
      const c = {id: `adj-${level}-${seed}`, who: `${pick(r, ADJ_PROPS)} (${th.name})`, tb, adj, level, seed};
      let s; try { s = AU.adj.solveCase(c); } catch (e) { continue; }
      if (s.gp <= 0 || s.np <= 0) continue;
      const vals = [s.gp, s.np, s.bsTotal, s.mgr, s.pdisc, s.pddCharge, s.icAmt, s.idwAmt, s.loanOut, ...Object.values(s.depV).map(d => d.amt)];
      if (vals.some(v => v % 100)) continue;
      c.ask = level === 'E' ? [['Closing capital', 'capClose']] : level === 'M' ? [['Bad debts and provision charged to P&L (write an excess as −)', 'pddCharge'], ['Closing capital', 'capClose']]
        : [["Manager's commission", 'mgr'], ['Debtors shown in the Balance Sheet', 'debtors'], ['Closing capital', 'capClose']];
      return c;
    }
    return null;
  }

  AU.gen = {TOPICS, THEMES, LEVELS, MOVES, make, extend, suggest, concepts, concept, topicOf, themeOf, rng, tbCase, TB_TYPES, misWrite, place, rectCase, rectBuild, RECT_TYPES, depCase, depSpec, provCase, say, story, gstCase, brsItem, brsCase, brsExtract, BRS_TB, BRS_EF, BRS_EB, adjCase};
});
