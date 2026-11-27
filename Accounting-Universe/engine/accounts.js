/* Accounting Universe engine — chart of accounts. No DOM.
   type   : asset | liability | capital | drawings | revenue | expense | party
            (normal balance: asset, expense, drawings → debit; liability, capital, revenue → credit; party → by balance)
   group  : where it sits — noncurrent | current | loan | trading | pl | owner
   trad   : traditional class — personal | real | nominal ; pk = natural | artificial | representative
   contra : a return account that reduces its partner (Purchases Return reduces Purchases, Sales Return reduces Sales) */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';

  const CHART = {};
  let order = 0;
  const def = (id, name, type, o) => { CHART[id] = Object.assign({id, name, type, order: order += 10}, o); };

  // owner
  def('capital', 'Capital', 'capital', {group: 'owner', trad: 'personal', pk: 'natural', why: "the owner's account: the business owes the owner what was brought in"});
  def('drawings', 'Drawings', 'drawings', {group: 'owner', trad: 'personal', pk: 'natural', why: 'money or goods the owner takes out for personal use'});
  // fixed (non-current) assets
  def('land', 'Land', 'asset', {group: 'noncurrent', trad: 'real', asset: true});
  def('building', 'Building', 'asset', {group: 'noncurrent', trad: 'real', asset: true});
  def('machinery', 'Machinery', 'asset', {group: 'noncurrent', trad: 'real', asset: true});
  def('furniture', 'Furniture', 'asset', {group: 'noncurrent', trad: 'real', asset: true});
  def('computers', 'Computers', 'asset', {group: 'noncurrent', trad: 'real', asset: true});
  def('vehicles', 'Vehicles', 'asset', {group: 'noncurrent', trad: 'real', asset: true});
  // current assets
  def('bank', 'Bank', 'asset', {group: 'current', trad: 'personal', pk: 'artificial', why: 'the bank is a company: a personal (artificial) account'});
  def('cash', 'Cash', 'asset', {group: 'current', trad: 'real'});
  // liabilities
  def('bankLoan', 'Bank Loan', 'liability', {group: 'loan', trad: 'personal', pk: 'artificial'});
  // goods (periodic method). Traditional class: the Goods A/c is real, split into these four for convenience
  // (as in the Class 11 notes, ch06); some books call Purchases/Sales nominal — the debit/credit result is the same.
  def('purchases', 'Purchases', 'expense', {group: 'trading', trad: 'real', pk: 'goods', role: 'purchases'});
  def('purchasesReturn', 'Purchases Return', 'expense', {group: 'trading', trad: 'real', pk: 'goods', role: 'purchasesReturn', contra: 'purchases'});
  def('sales', 'Sales', 'revenue', {group: 'trading', trad: 'real', pk: 'goods', role: 'sales'});
  def('salesReturn', 'Sales Return', 'revenue', {group: 'trading', trad: 'real', pk: 'goods', role: 'salesReturn', contra: 'sales'});
  // direct expenses (Trading A/c)
  def('wages', 'Wages', 'expense', {group: 'trading', trad: 'nominal', direct: true, expense: true});
  def('carriageInwards', 'Carriage Inwards', 'expense', {group: 'trading', trad: 'nominal', direct: true, expense: true});
  // indirect expenses (P&L A/c)
  for (const [id, name] of [['rent', 'Rent'], ['salary', 'Salary'], ['electricity', 'Electricity'], ['carriageOutwards', 'Carriage Outwards'],
    ['advertisement', 'Advertisement'], ['stationery', 'Printing & Stationery'], ['insurance', 'Insurance'], ['telephone', 'Telephone'],
    ['repairs', 'Repairs'], ['interestOnLoan', 'Interest on Loan'], ['discountAllowed', 'Discount Allowed'], ['generalExpenses', 'General Expenses']])
    def(id, name, 'expense', {group: 'pl', trad: 'nominal', expense: true});
  // other incomes (P&L A/c)
  // Chapter 15: charges and results that no cash is paid for or received for (kept out of "Pay an expense" / "Receive an income")
  def('depreciation', 'Depreciation', 'expense', {group: 'pl', trad: 'nominal', expense: true, noCash: true});
  def('lossOnSale', 'Loss on Sale of Asset', 'expense', {group: 'pl', trad: 'nominal', expense: true, noCash: true});
  def('profitOnSale', 'Profit on Sale of Asset', 'revenue', {group: 'pl', trad: 'nominal', income: true, noCash: true});
  // Chapter 16: debts written off, and a written-off debt later recovered (no cash is paid for the first)
  def('badDebts', 'Bad Debts', 'expense', {group: 'pl', trad: 'nominal', expense: true, noCash: true});
  def('badDebtsRecovered', 'Bad Debts Recovered', 'revenue', {group: 'pl', trad: 'nominal', income: true, noCash: true});
  for (const [id, name] of [['commission', 'Commission Received'], ['interestReceived', 'Interest Received'], ['rentReceived', 'Rent Received'], ['discountReceived', 'Discount Received']])
    def(id, name, 'revenue', {group: 'pl', trad: 'nominal', income: true});

  // a temporary account for the difference in the trial balance (Chapter 17); belongs to no class, closed by rectification
  def('suspense', 'Suspense', 'suspense', {group: 'suspense', trad: 'none', why: 'a temporary account that holds the difference in the trial balance until the errors are found'});
  const slug = s => String(s).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const parties = {};
  const ARTIFICIAL = /\b(ltd|limited|co|company|traders|stores|enterprises|industries|bank|agency|mart|& sons|corporation|llp)\b|&/i;

  /** id for a customer / supplier name ("Ravi" → "p:ravi"), creating its account on first use. */
  function party(name) {
    const n = String(name || '').trim();
    if (!n) throw new AU.AUError('Give the name of the customer or supplier.');
    const id = 'p:' + slug(n);
    if (!parties[id]) parties[id] = {id, name: n, type: 'party', group: 'party', trad: 'personal', pk: ARTIFICIAL.test(n) ? 'artificial' : 'natural', order: 5000};
    return id;
  }

  function get(id) {
    const a = CHART[id] || parties[id];
    if (!a) throw new AU.AUError(`Unknown account: ${id}`);
    return a;
  }
  const exists = id => !!(CHART[id] || parties[id]);
  /** "Furniture A/c", but a natural person stays "Ravi" (NCERT style). */
  const label = id => { const a = get(id); return a.type === 'party' && a.pk === 'natural' ? a.name : a.name + ' A/c'; };
  const normalSide = id => { const t = get(id).type; return t === 'asset' || t === 'expense' || t === 'drawings' ? 'dr' : t === 'party' ? null : 'cr'; };
  const list = filter => Object.values(CHART).filter(filter || (() => true));
  const TRAD_RULE = {
    personal: 'Debit the receiver, credit the giver',
    real: 'Debit what comes in, credit what goes out',
    nominal: 'Debit all expenses and losses, credit all incomes and gains',
  };

  AU.accounts = {CHART, get, exists, party, label, normalSide, list, slug, TRAD_RULE,
    assetsChoice: () => list(a => a.asset).map(a => [a.id, a.name]),
    expenseChoice: () => list(a => a.expense && !a.noCash).map(a => [a.id, a.name]),
    incomeChoice: () => list(a => a.income && !a.noCash).map(a => [a.id, a.name])};
});
