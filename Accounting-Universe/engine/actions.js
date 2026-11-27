/* Accounting Universe engine — business actions → one balanced journal entry each. No DOM.
   An action: {id, label, group, fields[], build(params, ctx) → {lines:[[acc, 'dr'|'cr', paise]], narration, stock, warnings, valuation}}
   ctx.bal(acc) = signed balance (debit − credit) before this transaction. Amounts are integer paise. */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const E = msg => new AU.AUError(msg);
  const fmt = p => AU.money.format(p, {sym: true});
  const A = () => AU.accounts;

  function amount(p, key, label) {
    const v = p[key || 'amount'];
    if (!Number.isSafeInteger(v) || v <= 0) throw E(`${label || 'Amount'} must be more than zero.`);
    return v;
  }
  const optAmount = (p, key) => (p[key] == null || p[key] === 0 ? 0 : amount(p, key, key === 'discount' ? 'Discount' : 'Cost'));
  function payAcc(mode) {
    if (mode === 'cash' || mode === 'bank') return mode;
    throw E('Choose cash or bank.');
  }
  function settle(p, credit) {
    if (p.mode === 'credit') {
      if (!credit) throw E('This cannot be on credit.');
      return A().party(p.party);
    }
    return payAcc(p.mode || 'cash');
  }
  const how = (p, party, dir) => p.mode === 'credit' ? (dir === 'from' ? ` on credit from ${A().get(party).name}` : ` on credit to ${A().get(party).name}`) : p.mode === 'bank' ? ' by cheque' : ' for cash';

  const F = {
    amount: {key: 'amount', kind: 'amount', label: 'Amount (₹)'},
    mode3: {key: 'mode', kind: 'choice', label: 'Paid / received', options: [['cash', 'Cash'], ['bank', 'Bank (cheque/UPI)'], ['credit', 'On credit']]},
    mode2: {key: 'mode', kind: 'choice', label: 'Through', options: [['cash', 'Cash'], ['bank', 'Bank']]},
    party: {key: 'party', kind: 'party', label: 'Customer / supplier', when: p => p.mode === 'credit'},
    partyReq: {key: 'party', kind: 'party', label: 'Name'},
    discount: {key: 'discount', kind: 'amount', label: 'Discount (₹)', optional: true},
    cost: {key: 'cost', kind: 'amount', label: 'Cost of these goods (₹, if known)', optional: true},
  };

  const ACTIONS = {};
  const act = (id, o) => { ACTIONS[id] = Object.assign({id}, o); };

  act('capital', {label: 'Introduce capital', group: 'Owner', fields: [F.amount, F.mode2],
    build(p, ctx) {
      const a = amount(p), into = payAcc(p.mode || 'cash');
      const first = ctx.bal('capital') === 0;
      return {lines: [[into, 'dr', a], ['capital', 'cr', a]], narration: first ? `Business started with ${into === 'cash' ? 'cash' : 'money in the bank'}` : 'Additional capital introduced'};
    }});

  act('drawCash', {label: 'Owner withdraws money', group: 'Owner', fields: [F.amount, F.mode2],
    build(p) { const a = amount(p), from = payAcc(p.mode || 'cash'); return {lines: [['drawings', 'dr', a], [from, 'cr', a]], narration: `${from === 'cash' ? 'Cash' : 'Money'} withdrawn for personal use`}; }});

  act('drawGoods', {label: 'Owner takes goods', group: 'Owner', fields: [Object.assign({}, F.amount, {label: 'Cost of goods taken (₹)'})],
    build(p) { const a = amount(p); return {lines: [['drawings', 'dr', a], ['purchases', 'cr', a]], narration: 'Goods taken for personal use (at cost)', stock: {delta: -a}}; }});

  act('buyGoods', {label: 'Purchase goods', group: 'Goods', fields: [F.amount, F.mode3, F.party],
    build(p) { const a = amount(p), cr = settle(p, true); return {lines: [['purchases', 'dr', a], [cr, 'cr', a]], narration: `Goods purchased${how(p, cr, 'from')}`, stock: {delta: a}}; }});

  act('sellGoods', {label: 'Sell goods', group: 'Goods', fields: [Object.assign({}, F.amount, {label: 'Sale value (₹)'}), F.mode3, F.party, F.cost],
    build(p) {
      const a = amount(p), dr = settle(p, true), c = optAmount(p, 'cost');
      return {lines: [[dr, 'dr', a], ['sales', 'cr', a]], narration: `Goods sold${how(p, dr, 'to')}`,
        stock: c ? {delta: -c} : {unknown: true}, warnings: c > a ? ['These goods were sold for less than their cost — a loss on this sale.'] : []};
    }});

  act('purchaseReturn', {label: 'Return goods to a supplier', group: 'Goods', fields: [F.amount, F.partyReq],
    build(p) { const a = amount(p), pa = A().party(p.party); return {lines: [[pa, 'dr', a], ['purchasesReturn', 'cr', a]], narration: `Goods returned to ${A().get(pa).name}`, stock: {delta: -a}}; }});

  act('salesReturn', {label: 'Goods returned by a customer', group: 'Goods', fields: [F.amount, F.partyReq, F.cost],
    build(p) { const a = amount(p), pa = A().party(p.party), c = optAmount(p, 'cost'); return {lines: [['salesReturn', 'dr', a], [pa, 'cr', a]], narration: `Goods returned by ${A().get(pa).name}`, stock: c ? {delta: c} : {unknown: true}}; }});

  act('buyAsset', {label: 'Purchase an asset', group: 'Assets', fields: [{key: 'asset', kind: 'choice', label: 'Asset', options: () => A().assetsChoice()}, F.amount, F.mode3, F.party],
    build(p) {
      const acc = A().get(p.asset || 'furniture'); if (!acc.asset) throw E('Choose an asset such as furniture or machinery.');
      const a = amount(p), cr = settle(p, true);
      return {lines: [[acc.id, 'dr', a], [cr, 'cr', a]], narration: `${acc.name} purchased${how(p, cr, 'from')}`};
    }});

  /* Chapter 15 — depreciation charged to the asset account, and the sale of an old asset (direct method) */
  act('chargeDepreciation', {label: 'Charge depreciation', group: 'Assets', fields: [{key: 'asset', kind: 'choice', label: 'Asset', options: () => A().assetsChoice()}, Object.assign({}, F.amount, {label: 'Depreciation (₹)'})],
    build(p, ctx) {
      const acc = A().get(p.asset || 'furniture'); if (!acc.asset) throw E('Choose an asset such as furniture or machinery.');
      const a = amount(p), bv = ctx.bal(acc.id);
      if (a > bv) throw E(bv > 0 ? `${acc.name} has a book value of only ${fmt(bv)}.` : `There is no ${acc.name.toLowerCase()} to depreciate.`);
      return {lines: [['depreciation', 'dr', a], [acc.id, 'cr', a]], narration: `Depreciation charged on ${acc.name.toLowerCase()}`};
    }});
  act('sellAsset', {label: 'Sell an old asset', group: 'Assets', fields: [{key: 'asset', kind: 'choice', label: 'Asset', options: () => A().assetsChoice()},
      Object.assign({}, F.amount, {label: 'Sold for (₹)'}), {key: 'bookValue', kind: 'amount', label: 'Book value of the part sold (₹, blank = all of it)', optional: true}, F.mode2],
    build(p, ctx) {
      const acc = A().get(p.asset || 'furniture'); if (!acc.asset) throw E('Choose an asset such as furniture or machinery.');
      const price = amount(p, 'amount', 'Sale price'), bal = ctx.bal(acc.id), bv = p.bookValue ? amount(p, 'bookValue', 'Book value') : bal;
      if (bal <= 0) throw E(`There is no ${acc.name.toLowerCase()} to sell.`);
      if (bv > bal) throw E(`${acc.name} has a book value of only ${fmt(bal)}.`);
      const into = payAcc(p.mode || 'cash'), diff = price - bv;
      const lines = [[into, 'dr', price], ...(diff < 0 ? [['lossOnSale', 'dr', -diff]] : []), [acc.id, 'cr', bv], ...(diff > 0 ? [['profitOnSale', 'cr', diff]] : [])];
      return {lines, narration: `Old ${acc.name.toLowerCase()} sold${diff < 0 ? `, loss ${fmt(-diff)}` : diff > 0 ? `, profit ${fmt(diff)}` : ' at book value'}`};
    }});

  act('payExpense', {label: 'Pay an expense', group: 'Expenses', fields: [{key: 'expense', kind: 'choice', label: 'Expense', options: () => A().expenseChoice()}, F.amount, F.mode2],
    build(p) {
      const acc = A().get(p.expense || 'rent'); if (!acc.expense) throw E('Choose an expense such as rent or salary.');
      const a = amount(p), from = payAcc(p.mode || 'cash');
      return {lines: [[acc.id, 'dr', a], [from, 'cr', a]], narration: `${acc.name} paid${from === 'bank' ? ' by cheque' : ''}`};
    }});

  act('receiveIncome', {label: 'Receive an income', group: 'Income', fields: [{key: 'income', kind: 'choice', label: 'Income', options: () => A().incomeChoice()}, F.amount, F.mode2],
    build(p) {
      const acc = A().get(p.income || 'commission'); if (!acc.income || acc.id === 'discountReceived') throw E('Choose an income such as commission or interest.');
      const a = amount(p), into = payAcc(p.mode || 'cash');
      return {lines: [[into, 'dr', a], [acc.id, 'cr', a]], narration: `${acc.name.replace(' Received', '')} received${into === 'bank' ? ' in the bank' : ''}`};
    }});

  act('receiveFromDebtor', {label: 'Receive from a customer', group: 'Customers & suppliers', fields: [F.partyReq, F.amount, F.discount, F.mode2],
    build(p, ctx) {
      const pa = A().party(p.party), a = amount(p), d = optAmount(p, 'discount'), into = payAcc(p.mode || 'cash'), owed = ctx.bal(pa);
      const w = owed <= 0 ? [`${A().get(pa).name} did not owe anything — this is an advance received.`] : a + d > owed ? [`${A().get(pa).name} owed only ${fmt(owed)} — the extra is an advance.`] : [];
      return {lines: [[into, 'dr', a], ...(d ? [['discountAllowed', 'dr', d]] : []), [pa, 'cr', a + d]],
        narration: `Received from ${A().get(pa).name}${d ? `, discount allowed ${fmt(d)}` : ''}`, warnings: w};
    }});

  act('payCreditor', {label: 'Pay a supplier', group: 'Customers & suppliers', fields: [F.partyReq, F.amount, F.discount, F.mode2],
    build(p, ctx) {
      const pa = A().party(p.party), a = amount(p), d = optAmount(p, 'discount'), from = payAcc(p.mode || 'cash'), owed = -ctx.bal(pa);
      const w = owed <= 0 ? [`Nothing was owed to ${A().get(pa).name} — this is an advance paid.`] : a + d > owed ? [`Only ${fmt(owed)} was owed to ${A().get(pa).name} — the extra is an advance.`] : [];
      return {lines: [[pa, 'dr', a + d], [from, 'cr', a], ...(d ? [['discountReceived', 'cr', d]] : [])],
        narration: `Paid to ${A().get(pa).name}${d ? `, discount received ${fmt(d)}` : ''}`, warnings: w};
    }});

  /* Chapter 16 — a debt that cannot be collected is written off; if the money comes in later, it is an income */
  act('writeOffBadDebt', {label: 'Write off a bad debt', group: 'Customers & suppliers', fields: [F.partyReq, Object.assign({}, F.amount, {label: 'Amount that cannot be collected (₹)'})],
    build(p, ctx) {
      const pa = A().party(p.party), a = amount(p), owed = ctx.bal(pa), who = A().get(pa).name;
      if (owed <= 0) throw E(`${who} does not owe anything — there is no debt to write off.`);
      if (a > owed) throw E(`${who} owes only ${fmt(owed)}.`);
      return {lines: [['badDebts', 'dr', a], [pa, 'cr', a]], narration: `Amount due from ${who} written off as bad debt${a < owed ? ' (the rest is still due)' : ''}`};
    }});
  act('recoverBadDebt', {label: 'Recover a bad debt written off earlier', group: 'Customers & suppliers', fields: [F.amount, F.mode2],
    build(p) { const a = amount(p), into = payAcc(p.mode || 'cash'); return {lines: [[into, 'dr', a], ['badDebtsRecovered', 'cr', a]], narration: 'Bad debt written off earlier now recovered'}; }});

  act('takeLoan', {label: 'Take a bank loan', group: 'Loans', fields: [F.amount, Object.assign({}, F.mode2, {label: 'Loan money goes into'})],
    build(p) { const a = amount(p), into = payAcc(p.mode || 'bank'); return {lines: [[into, 'dr', a], ['bankLoan', 'cr', a]], narration: 'Loan taken from the bank'}; }});

  act('repayLoan', {label: 'Repay the bank loan', group: 'Loans', fields: [F.amount, F.mode2],
    build(p, ctx) {
      const a = amount(p), from = payAcc(p.mode || 'bank'), owed = -ctx.bal('bankLoan');
      if (a > owed) throw E(owed > 0 ? `Only ${fmt(owed)} of the loan is still owed.` : 'There is no bank loan to repay.');
      return {lines: [['bankLoan', 'dr', a], [from, 'cr', a]], narration: 'Part of the bank loan repaid'};
    }});

  act('payInterest', {label: 'Pay interest on the loan', group: 'Loans', fields: [F.amount, F.mode2],
    build(p) { const a = amount(p), from = payAcc(p.mode || 'bank'); return {lines: [['interestOnLoan', 'dr', a], [from, 'cr', a]], narration: 'Interest on the bank loan paid'}; }});

  act('deposit', {label: 'Deposit cash into the bank', group: 'Cash & bank', fields: [F.amount],
    build(p) { const a = amount(p); return {lines: [['bank', 'dr', a], ['cash', 'cr', a]], narration: 'Cash deposited into the bank', contra: true}; }});

  act('withdraw', {label: 'Withdraw cash from the bank', group: 'Cash & bank', fields: [F.amount],
    build(p) { const a = amount(p); return {lines: [['cash', 'dr', a], ['bank', 'cr', a]], narration: 'Cash withdrawn from the bank for office use', contra: true}; }});

  act('closingStock', {label: 'Count the closing stock', group: 'Period end', fields: [Object.assign({}, F.amount, {label: 'Value of goods counted, at cost (₹)'})],
    build(p) {
      const v = p.amount;
      if (!Number.isSafeInteger(v) || v < 0) throw E('Closing stock must be zero or more.');
      return {lines: [], valuation: v, narration: 'Closing stock counted and valued at cost'};
    }});

  AU.actions = {ACTIONS, get(id) { const a = ACTIONS[id]; if (!a) throw E(`Unknown action: ${id}`); return a; }, list: () => Object.values(ACTIONS)};
});
