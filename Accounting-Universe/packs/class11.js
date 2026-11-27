/* Accounting Universe — Class 11 pack (CBSE 055, 2026-27): ABC Traders. Learning content only; the numbers
   always come from the engine. Amounts here are written in rupees and converted to paise on load. */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const rs = x => AU.money.rs(x);
  const T = (date, action, params, extra) => Object.assign({date, action, params}, extra || {});

  /* The brief's demonstration business (section 21), dated April 2026. */
  const ABC_DEMO = [
    T('2026-04-01', 'capital', {amount: rs(100000), mode: 'cash'}),
    T('2026-04-02', 'deposit', {amount: rs(40000)}),
    T('2026-04-03', 'buyAsset', {asset: 'furniture', amount: rs(10000), mode: 'cash'}),
    T('2026-04-05', 'buyGoods', {amount: rs(20000), mode: 'cash'}),
    T('2026-04-06', 'buyGoods', {amount: rs(15000), mode: 'credit', party: 'Ravi'}),
    T('2026-04-10', 'sellGoods', {amount: rs(12000), mode: 'cash'}, {assumptions: ['Cost of the goods sold is not given, so stock must be counted at the period end.']}),
    T('2026-04-12', 'sellGoods', {amount: rs(8000), mode: 'credit', party: 'Kumar'}, {assumptions: ['Cost of the goods sold is not given.']}),
    T('2026-04-15', 'receiveFromDebtor', {party: 'Kumar', amount: rs(5000), mode: 'cash'}, {assumptions: ['Mode not stated — assumed cash.']}),
    T('2026-04-18', 'payCreditor', {party: 'Ravi', amount: rs(5000), mode: 'cash'}, {assumptions: ['Mode not stated — assumed cash.']}),
    T('2026-04-20', 'payExpense', {expense: 'rent', amount: rs(2000), mode: 'cash'}),
    T('2026-04-25', 'payExpense', {expense: 'salary', amount: rs(3000), mode: 'cash'}),
    T('2026-04-27', 'receiveIncome', {income: 'commission', amount: rs(1000), mode: 'cash'}),
    T('2026-04-30', 'drawCash', {amount: rs(2000), mode: 'cash'}),
  ];

  /* Milestone 0: the brief's first end-to-end flow. */
  const FIRST_FLOW = [
    T('2026-04-01', 'capital', {amount: rs(100000), mode: 'cash'}),
    T('2026-04-02', 'buyAsset', {asset: 'furniture', amount: rs(20000), mode: 'cash'}),
  ];

  /* Milestone 2 — Accounting Equation Simulator: the brief's story (section 5), in order. */
  const EQ_STORY = [
    {text: 'Owner introduces ₹1,00,000 as capital', action: 'capital', params: {amount: rs(100000), mode: 'cash'}},
    {text: 'Purchase furniture for ₹20,000 cash', action: 'buyAsset', params: {asset: 'furniture', amount: rs(20000), mode: 'cash'}},
    {text: 'Purchase goods for ₹30,000 cash', action: 'buyGoods', params: {amount: rs(30000), mode: 'cash'}},
    {text: 'Purchase goods worth ₹15,000 on credit from Ravi', action: 'buyGoods', params: {amount: rs(15000), mode: 'credit', party: 'Ravi'}},
    {text: 'Borrow ₹25,000 from a bank', action: 'takeLoan', params: {amount: rs(25000), mode: 'bank'}},
    {text: 'Pay rent of ₹5,000', action: 'payExpense', params: {expense: 'rent', amount: rs(5000), mode: 'cash'}},
    {text: 'Receive commission of ₹3,000', action: 'receiveIncome', params: {income: 'commission', amount: rs(3000), mode: 'cash'}},
    {text: 'Withdraw ₹2,000 for personal use', action: 'drawCash', params: {amount: rs(2000), mode: 'cash'}},
  ];
  /* "Try your own" in the simulator. Sales ask for the cost so the stock (and profit) stay known. */
  const EQ_TRY = [
    ['Buy furniture for cash', 'buyAsset', {asset: 'furniture', mode: 'cash'}], ['Buy machinery on credit from Modern Furniture Co.', 'buyAsset', {asset: 'machinery', mode: 'credit', party: 'Modern Furniture Co.'}],
    ['Buy goods for cash', 'buyGoods', {mode: 'cash'}], ['Buy goods on credit from Ravi', 'buyGoods', {mode: 'credit', party: 'Ravi'}],
    ['Sell goods for cash', 'sellGoods', {mode: 'cash'}, true], ['Sell goods on credit to Kumar', 'sellGoods', {mode: 'credit', party: 'Kumar'}, true],
    ['Pay salary in cash', 'payExpense', {expense: 'salary', mode: 'cash'}], ['Pay rent in cash', 'payExpense', {expense: 'rent', mode: 'cash'}],
    ['Receive commission in cash', 'receiveIncome', {income: 'commission', mode: 'cash'}], ['Pay Ravi (creditor) in cash', 'payCreditor', {party: 'Ravi', mode: 'cash'}],
    ['Receive cash from Kumar (debtor)', 'receiveFromDebtor', {party: 'Kumar', mode: 'cash'}], ['Repay part of the bank loan from bank', 'repayLoan', {mode: 'bank'}],
    ['Deposit cash into the bank', 'deposit', {}], ['Owner brings in more capital (cash)', 'capital', {mode: 'cash'}], ['Owner withdraws cash', 'drawCash', {mode: 'cash'}],
  ].map(([label, action, params, cost]) => ({label, action, params, cost: !!cost}));

  /* Milestone 2 — Debit & Credit Laboratory: 20 transactions, easy → tricky. `setup` runs first on a fresh business
     (so the accounts have something to pay from or settle); only the last transaction is asked. */
  const SET = {cap: ['capital', {amount: rs(200000), mode: 'cash'}], dep: ['deposit', {amount: rs(100000)}],
    ravi: ['buyGoods', {amount: rs(15000), mode: 'credit', party: 'Ravi'}], ravi5: ['buyGoods', {amount: rs(5000), mode: 'credit', party: 'Ravi'}],
    kumar: ['sellGoods', {amount: rs(9000), mode: 'credit', party: 'Kumar'}], goods: ['buyGoods', {amount: rs(8000), mode: 'cash'}]};
  const Q = (id, level, text, setup, action, params) => ({id, level, text, setup: setup.map(k => SET[k]), action, params});
  const DRCR_LEVELS = ['Cash and property', 'Expenses, incomes and loans', 'People: debtors and creditors', 'Tricky ones'];
  const DRCR = [
    Q('q01', 1, 'Started business with cash ₹1,00,000.', [], 'capital', {amount: rs(100000), mode: 'cash'}),
    Q('q02', 1, 'Deposited ₹40,000 cash into the bank.', ['cap'], 'deposit', {amount: rs(40000)}),
    Q('q03', 1, 'Bought furniture for ₹10,000 in cash.', ['cap'], 'buyAsset', {asset: 'furniture', amount: rs(10000), mode: 'cash'}),
    Q('q04', 1, 'Bought machinery for ₹25,000 and paid by cheque.', ['cap', 'dep'], 'buyAsset', {asset: 'machinery', amount: rs(25000), mode: 'bank'}),
    Q('q05', 1, 'Bought goods for ₹8,000 in cash.', ['cap'], 'buyGoods', {amount: rs(8000), mode: 'cash'}),
    Q('q06', 2, 'Sold goods for ₹12,000 in cash.', ['cap', 'goods'], 'sellGoods', {amount: rs(12000), mode: 'cash'}),
    Q('q07', 2, 'Paid rent ₹3,000 in cash.', ['cap'], 'payExpense', {expense: 'rent', amount: rs(3000), mode: 'cash'}),
    Q('q08', 2, 'Paid salary ₹5,000 by cheque.', ['cap', 'dep'], 'payExpense', {expense: 'salary', amount: rs(5000), mode: 'bank'}),
    Q('q09', 2, 'Received commission ₹1,500 in cash.', ['cap'], 'receiveIncome', {income: 'commission', amount: rs(1500), mode: 'cash'}),
    Q('q10', 2, 'Took a loan of ₹50,000 from the bank; the amount was credited to the business bank account.', ['cap'], 'takeLoan', {amount: rs(50000), mode: 'bank'}),
    Q('q11', 3, 'Bought goods on credit from Ravi for ₹15,000.', ['cap'], 'buyGoods', {amount: rs(15000), mode: 'credit', party: 'Ravi'}),
    Q('q12', 3, 'Sold goods on credit to Kumar for ₹9,000.', ['cap', 'goods'], 'sellGoods', {amount: rs(9000), mode: 'credit', party: 'Kumar'}),
    Q('q13', 3, 'Paid ₹10,000 in cash to Ravi (who supplied goods on credit earlier).', ['cap', 'ravi'], 'payCreditor', {party: 'Ravi', amount: rs(10000), mode: 'cash'}),
    Q('q14', 3, 'Received a cheque of ₹4,000 from Kumar (a customer) and deposited it into the bank.', ['cap', 'kumar'], 'receiveFromDebtor', {party: 'Kumar', amount: rs(4000), mode: 'bank'}),
    Q('q15', 3, 'Bought furniture on credit from Modern Furniture Co. for ₹6,000.', ['cap'], 'buyAsset', {asset: 'furniture', amount: rs(6000), mode: 'credit', party: 'Modern Furniture Co.'}),
    Q('q16', 4, 'The owner withdrew ₹2,000 in cash for personal use.', ['cap'], 'drawCash', {amount: rs(2000), mode: 'cash'}),
    Q('q17', 4, 'The owner took goods costing ₹1,000 from the business for personal use.', ['cap', 'goods'], 'drawGoods', {amount: rs(1000)}),
    Q('q18', 4, 'Returned goods worth ₹2,000 to Ravi.', ['cap', 'ravi'], 'purchaseReturn', {party: 'Ravi', amount: rs(2000)}),
    Q('q19', 4, 'Kumar returned goods worth ₹1,000.', ['cap', 'kumar'], 'salesReturn', {party: 'Kumar', amount: rs(1000)}),
    Q('q20', 4, 'Paid Ravi ₹4,900 in cash in full settlement of ₹5,000 owed to him.', ['cap', 'ravi5'], 'payCreditor', {party: 'Ravi', amount: rs(4900), discount: rs(100), mode: 'cash'}),
  ];
  /* the account chips the learner picks from (the brief's list + what the 20 transactions need + a few that are never right) */
  const DRCR_ACCOUNTS = ['cash', 'bank', 'furniture', 'machinery', 'capital', 'drawings', 'bankLoan', 'purchases', 'purchasesReturn', 'sales', 'salesReturn',
    'rent', 'salary', 'commission', 'discountAllowed', 'discountReceived', 'interestOnLoan', '@Ravi', '@Kumar', '@Modern Furniture Co.'];

  /* Milestone 4 — a fuller month for the Statements Studio: both returns, direct expenses, a loan with interest, an income,
     drawings and a stock count, so every line of the Trading A/c, the P&L A/c and each Balance Sheet group appears. */
  const STUDIO_DEMO = [
    T('2026-04-01', 'capital', {amount: rs(200000), mode: 'cash'}),
    T('2026-04-01', 'deposit', {amount: rs(100000)}),
    T('2026-04-02', 'takeLoan', {amount: rs(50000), mode: 'bank'}),
    T('2026-04-03', 'buyAsset', {asset: 'machinery', amount: rs(40000), mode: 'bank'}),
    T('2026-04-04', 'buyGoods', {amount: rs(60000), mode: 'credit', party: 'Ravi'}),
    T('2026-04-06', 'purchaseReturn', {party: 'Ravi', amount: rs(5000)}),
    T('2026-04-07', 'buyGoods', {amount: rs(20000), mode: 'cash'}),
    T('2026-04-08', 'payExpense', {expense: 'wages', amount: rs(3000), mode: 'cash'}),
    T('2026-04-08', 'payExpense', {expense: 'carriageInwards', amount: rs(1000), mode: 'cash'}),
    T('2026-04-12', 'sellGoods', {amount: rs(50000), mode: 'cash'}, {assumptions: ['Cost of the goods sold is not given; the stock is counted at the month end.']}),
    T('2026-04-15', 'sellGoods', {amount: rs(30000), mode: 'credit', party: 'Kumar'}),
    T('2026-04-17', 'salesReturn', {party: 'Kumar', amount: rs(2000)}),
    T('2026-04-20', 'payExpense', {expense: 'rent', amount: rs(4000), mode: 'cash'}),
    T('2026-04-25', 'payExpense', {expense: 'salary', amount: rs(6000), mode: 'cash'}),
    T('2026-04-28', 'payInterest', {amount: rs(500), mode: 'bank'}),
    T('2026-04-29', 'receiveIncome', {income: 'commission', amount: rs(1500), mode: 'cash'}),
    T('2026-04-30', 'drawCash', {amount: rs(3000), mode: 'cash'}),
    T('2026-04-30', 'closingStock', {amount: rs(25000)}),
  ];

  /* Milestone 3 — Trial Balance Laboratory: ten sets of April books for ABC Traders (the 13 demo transactions), each kept by a
     different trainee. One may be right; the rest hide one kind of error. Transaction numbers are 1-based. */
  const TB_CASES = [
    {id: 'c01', who: 'Asha', err: {type: 'wrongSide', txn: 10, acc: 'rent'}},
    {id: 'c02', who: 'Bala', err: {type: 'omitAll', txn: 12}},
    {id: 'c03', who: 'Chitra', err: {type: 'none'}},
    {id: 'c04', who: 'Dev', err: {type: 'wrongAmt', txn: 11, acc: 'salary', amt: rs(300)}},
    {id: 'c05', who: 'Esther', err: {type: 'wrongAcc', txn: 9, acc: 'p:ravi', to: 'p:kumar'}},
    {id: 'c06', who: 'Farhan', err: {type: 'omitPost', txn: 8, acc: 'p:kumar'}},
    {id: 'c07', who: 'Gita', err: {type: 'principle', txn: 3, acc: 'furniture', to: 'purchases'}},
    {id: 'c08', who: 'Hari', err: {type: 'tbAmt', acc: 'cash', amt: rs(63000)}},
    {id: 'c09', who: 'Indu', err: {type: 'reverse', txn: 10}},
    {id: 'c10', who: 'Joseph', err: {type: 'compensating', parts: [{type: 'wrongAmt', txn: 4, acc: 'purchases', amt: rs(21000)}, {type: 'wrongAmt', txn: 6, acc: 'sales', amt: rs(13000)}]}},
  ];

  /* Milestone 6 — Rectification Lab: two classic sets on books the learner already knows (transaction numbers are 1-based).
     ABC Traders gets its stock count (22,000) so that profit is known. */
  const RECT_CASES = [
    {id: 'r1', who: 'Asha', books: 'abc', stage: 1, title: 'ABC Traders — errors found before the trial balance', errs: [
      {type: 'wrongSide', txn: 10, acc: 'rent'}, {type: 'omitPost', txn: 8, acc: 'p:kumar'},
      {type: 'principle', txn: 3, acc: 'furniture', to: 'purchases'}, {type: 'wrongAcc', txn: 9, acc: 'p:ravi', to: 'p:kumar'}]},
    {id: 'r2', who: 'Bala', books: 'studio', stage: 2, title: 'Thendral Sweets — errors found after the trial balance (Suspense A/c)', errs: [
      {type: 'wrongAmt', txn: 14, acc: 'salary', amt: rs(600)}, {type: 'omitPost', txn: 11, acc: 'p:kumar'}, {type: 'wrongSide', txn: 8, acc: 'wages'},
      {type: 'journalAmt', txn: 13, amt: rs(400)}, {type: 'principle', txn: 4, acc: 'machinery', to: 'purchases'}, {type: 'reverse', txn: 16}]},
  ];
  const rectBooks = id => { const b = id === 'abc' ? load(ABC_DEMO) : load(STUDIO_DEMO); if (id === 'abc') b.add('closingStock', {amount: rs(22000)}, {date: '2026-04-30'}); return b.books(); };

  /* Milestone 6b — Depreciation Lab: the four multi-year illustrations of the Chapter 15 notes, as classic problems.
     Amounts in rupees here; the lab converts. `extra` = expenses added to cost (installation, freight). */
  const DEP_CASES = [
    {id: 'd4', who: 'Arjun Traders', name: 'Machinery', method: 'SLM', rate: 10, recording: 'asset', start: 2023, years: 3, note: 'notes 15.9, Illustration 4',
      items: [{id: 'M', label: 'Machine', date: '2023-10-01', cost: 240000, extra: 10000, extraWhat: 'installation'}]},
    {id: 'd5', who: 'Nilgiri Industries', name: 'Machinery', method: 'WDV', rate: 20, recording: 'asset', start: 2023, years: 3, note: 'notes 15.11, Illustration 5',
      items: [{id: 'A', label: 'Machine A', date: '2023-04-01', cost: 300000}, {id: 'B', label: 'Machine B', date: '2023-10-01', cost: 160000}, {id: 'C', label: 'Machine C', date: '2026-01-01', cost: 100000}],
      sales: [{id: 'A', date: '2025-09-30', price: 150000}]},
    {id: 'd6', who: 'Godavari Packaging', name: 'Machinery', method: 'SLM', rate: 10, recording: 'provision', start: 2023, years: 3, note: 'notes 15.11, Illustration 6',
      items: [{id: 'X', label: 'Machine X', date: '2023-04-01', cost: 200000}, {id: 'Y', label: 'Machine Y', date: '2023-04-01', cost: 120000}, {id: 'Z', label: 'Machine Z', date: '2025-10-01', cost: 150000}],
      sales: [{id: 'Y', date: '2025-07-01', price: 85000}]},
    {id: 'd7', who: 'Mahanadi Enterprises', name: 'Machinery', method: 'WDV', rate: 20, recording: 'provision', start: 2024, years: 3, note: 'notes 15.11, Illustration 7',
      items: [{id: 'P', label: 'Machine P', date: '2024-04-01', cost: 400000}, {id: 'Q', label: 'Machine Q', date: '2024-04-01', cost: 200000}, {id: 'R', label: 'Machine R', date: '2025-07-01', cost: 240000}],
      sales: [{id: 'Q', date: '2025-12-31', price: 145000}]},
  ];

  /* Chapter 16 — Provisions and Reserves. Classic problems (rupees) solved by AU.prov.solveCase. The first three and the
     last two are the notes' own figures; p4 is a three-year problem written for the lab (figures recomputed in tests). */
  const PR_CASES = [
    {id: 'p1', kind: 'pdd', who: 'Sagar Stores', start: 2025, opening: 6000, years: [{debtors: 205000, further: 5000, rate: 5}], note: 'notes 16.2, Illustration 1'},
    {id: 'p2', kind: 'pdd', who: 'Sagar Stores', start: 2025, opening: 18000, years: [{debtors: 205000, further: 5000, rate: 5}], note: 'notes 16.2, Illustration 2 — old provision more than required'},
    {id: 'p3', kind: 'pdd', who: 'Kaveri Traders', start: 2025, opening: 4000, years: [{debtors: 150000, further: 10000, rate: 5}], note: 'notes 16.12, MCQ 6'},
    {id: 'p4', kind: 'pdd', who: 'Meena Traders', start: 2023, opening: 8000, note: 'three years: the provision carried forward, and an excess written back',
      years: [{debtors: 190000, bdDuring: 3000, bdDate: '2023-11-20', further: 2000, rate: 5}, {debtors: 246000, bdDuring: 4500, bdDate: '2024-09-12', further: 6000, rate: 5},
        {debtors: 161200, bdDuring: 1200, bdDate: '2026-01-18', further: 1200, rate: 5}]},
    {id: 'p5', kind: 'secret', who: 'A trader', note: 'notes 16.8, Illustration 3',
      items: [{m: 'dep', what: 'machinery', base: 400000, used: 25, proper: 15}, {m: 'stock', shown: 250000, proper: 280000}, {m: 'pdd', base: 300000, used: 10, proper: 5}]},
    {id: 'p6', kind: 'reserve', who: 'Sagar Stores', y: 2025, profit: 300000, note: 'notes 16.10, Illustration 4',
      transfers: [{acc: 'General Reserve A/c', pct: 10, why: '10% of net profit transferred to General Reserve'},
        {acc: 'Investment Fluctuation Reserve A/c', amt: 25000, why: 'specific reserve created for a fall in the market value of investments'}],
      invest: {amt: 50000, date: '2026-04-01'}},
  ];
  /* "Which is it?" — [situation, kind, why]. Kinds: prov, gen, spec, cap, secret, fund. */
  const PR_KINDS = {prov: 'Provision', gen: 'General reserve', spec: 'Specific reserve', cap: 'Capital reserve', secret: 'Secret reserve', fund: 'Reserve fund'};
  const PR_CLASSIFY = [
    ['₹15,000 is set aside at the year end because some customers may not pay.', 'prov', 'A known loss whose amount is uncertain — a charge against profit, made even in a loss year.'],
    ['Depreciation is collected year after year in a separate account; the machine stays at cost.', 'prov', 'Provision for depreciation: a charge against profit, shown as a deduction from the asset.'],
    ['Tax on this year’s profit is expected, but the exact amount is not assessed yet.', 'prov', 'Provision for taxation — a known liability of uncertain amount (liabilities side).'],
    ['An amount is kept for the discount debtors are likely to take for paying early.', 'prov', 'Provision for discount on debtors — a charge against profit, deducted from debtors.'],
    ['The expected cost of repairing goods sold under a one-year warranty is set aside.', 'prov', 'A provision for warranty claims: the liability is known, its amount is not.'],
    ['A court case is likely to be lost; the damages are not decided yet, so an amount is set aside.', 'prov', 'Provision for legal damages — a known liability whose amount cannot be found exactly.'],
    ['An old book calls it “Reserve for doubtful debts”.', 'prov', 'Trap: the name says reserve, but it is a provision — a charge against profit, deducted from debtors.'],
    ['10% of net profit is kept in the business “for any future need”.', 'gen', 'No purpose is named — a general (free) reserve, an appropriation of profit.'],
    ['Profit is retained to strengthen the business; no purpose is stated.', 'gen', 'A general reserve: it can be used for any purpose later.'],
    ['Profit is kept back to finance expansion out of the business’s own funds.', 'gen', 'Ploughing back profit for growth — a general reserve.'],
    ['Profit is kept aside so the dividend can stay the same in a bad year.', 'spec', 'Dividend Equalisation Reserve — created for one named purpose.'],
    ['Profit is set aside in case the market value of investments falls.', 'spec', 'Investment Fluctuation Reserve — a specific reserve.'],
    ['Profit is set aside to meet claims of workers injured at work.', 'spec', 'Workmen Compensation Reserve — a specific reserve.'],
    ['Profit is set aside to repay debentures when they fall due.', 'spec', 'Debenture Redemption Reserve — a specific reserve.'],
    ['Premium received when a company issues shares above face value.', 'cap', 'Securities premium — a capital profit, not earned from trading.'],
    ['Profit made on selling an old building.', 'cap', 'Profit on the sale of a fixed asset is a capital profit → capital reserve.'],
    ['Land is revalued upward and the gain is kept aside.', 'cap', 'Profit on revaluation of fixed assets — a capital reserve.'],
    ['Profit a company earned before it was incorporated.', 'cap', 'Pre-incorporation profit is a capital profit → capital reserve.'],
    ['Profit on redeeming the company’s own debentures below their face value.', 'cap', 'A capital profit → capital reserve; not normally available for dividend.'],
    ['Machinery is depreciated @ 25% when 15% would be fair.', 'secret', 'Excess depreciation hides profit — a secret reserve not shown in the Balance Sheet.'],
    ['Closing stock is valued at ₹2,00,000 though it is worth ₹2,30,000.', 'secret', 'Undervaluing stock understates profit by ₹30,000 — a secret reserve.'],
    ['A new office computer is debited to Office Expenses.', 'secret', 'Capital expenditure charged to revenue understates profit — a secret reserve.'],
    ['Provision for doubtful debts is made @ 10% when 5% is enough.', 'secret', 'Over-provision hides profit — a secret reserve.'],
    ['A contingent liability is shown as an actual liability.', 'secret', 'Overstating liabilities understates capital and profit — a secret reserve.'],
    ['The general reserve of ₹1,00,000 is invested in Government securities.', 'fund', 'A reserve invested outside the business is a reserve fund.'],
    ['A reserve’s money is put in fixed deposits so cash is ready when needed.', 'fund', 'Invested outside → reserve fund (the investment also appears on the assets side).'],
    ['A reserve is kept in Government bonds that earn interest.', 'fund', 'Reserve fund: it earns interest or dividend on the investment.'],
  ];

  /* Chapters 10–11 — Cash Book and the other special purpose books. Classic problems (rupees), the notes' own
     illustrations; AU.sub.solveCase turns them into books. A row: {date, text, cb: [[side, col, particulars, amt, contra]],
     day: {book, party, ref, items [[desc, qty, rate]], td}, jp: {lines, narration}, goes: 'CB' | 'JP' (left out of this book)}. */
  const C = (date, text, o) => Object.assign({date, text}, o);
  const SB_CASES = [
    {id: 'b1', kind: 'cash', who: 'Meera Traders', month: 'April 2026', start: '2026-04-01', single: true, opening: {cash: 48000, bank: 0}, note: 'notes 10.3, Illustration 1 — single column cash book',
      rows: [C('2026-04-03', 'Purchased goods for cash ₹15,000', {cb: [['cr', 'cash', 'By Purchases A/c', 15000]]}),
        C('2026-04-05', 'Sold goods for cash ₹22,500', {cb: [['dr', 'cash', 'To Sales A/c', 22500]]}),
        C('2026-04-08', 'Paid wages ₹1,800', {cb: [['cr', 'cash', 'By Wages A/c', 1800]]}),
        C('2026-04-10', 'Received ₹9,600 from Ravi in full settlement of ₹10,000', {cb: [['dr', 'cash', 'To Ravi', 9600]], jp: {lines: [['Discount Allowed A/c', 'dr', 400], ['Ravi', 'cr', 400]], narration: 'discount allowed to Ravi'}}),
        C('2026-04-12', 'Paid Suresh (creditor) ₹12,000', {cb: [['cr', 'cash', 'By Suresh', 12000]]}),
        C('2026-04-15', 'Bought furniture for cash ₹7,500', {cb: [['cr', 'cash', 'By Furniture A/c', 7500]]}),
        C('2026-04-18', 'Paid rent ₹6,000', {cb: [['cr', 'cash', 'By Rent A/c', 6000]]}),
        C('2026-04-20', 'Commission received ₹2,000', {cb: [['dr', 'cash', 'To Commission A/c', 2000]]}),
        C('2026-04-22', 'Cash sales ₹14,800', {cb: [['dr', 'cash', 'To Sales A/c', 14800]]}),
        C('2026-04-24', 'Withdrew cash for personal use ₹3,000', {cb: [['cr', 'cash', 'By Drawings A/c', 3000]]}),
        C('2026-04-26', 'Bought stationery ₹650', {cb: [['cr', 'cash', 'By Stationery A/c', 650]]}),
        C('2026-04-28', 'Paid electricity bill ₹1,950', {cb: [['cr', 'cash', 'By Electricity Charges A/c', 1950]]}),
        C('2026-04-30', 'Paid salaries ₹8,000', {cb: [['cr', 'cash', 'By Salaries A/c', 8000]]}),
        C('2026-04-30', 'Purchased goods on credit from Hari ₹6,000', {day: {book: 'P', party: 'Hari', amt: 6000}})]},
    {id: 'b2', kind: 'cash', who: 'Harsh & Co.', month: 'June 2026', start: '2026-06-01', opening: {cash: 8000, bank: -22000}, note: 'notes 10.4, Illustration 4 — double column, opening and closing overdraft',
      rows: [C('2026-06-03', 'Cash sales ₹30,000', {cb: [['dr', 'cash', 'To Sales A/c', 30000]]}),
        C('2026-06-04', 'Deposited ₹25,000 into bank', {cb: [['dr', 'bank', 'To Cash A/c', 25000, true], ['cr', 'cash', 'By Bank A/c', 25000, true]]}),
        C('2026-06-08', 'Paid Arora by cheque ₹18,500', {cb: [['cr', 'bank', 'By Arora', 18500]]}),
        C('2026-06-12', 'Cash purchases ₹6,000', {cb: [['cr', 'cash', 'By Purchases A/c', 6000]]}),
        C('2026-06-15', 'Bought machinery, paid by cheque ₹30,000', {cb: [['cr', 'bank', 'By Machinery A/c', 30000]]}),
        C('2026-06-18', 'Received a cheque from Bose ₹15,000 and deposited it', {cb: [['dr', 'bank', 'To Bose', 15000]]}),
        C('2026-06-20', 'Commission received by cheque (deposited) ₹3,000', {cb: [['dr', 'bank', 'To Commission A/c', 3000]]}),
        C('2026-06-22', 'Withdrew from bank for office ₹4,000', {cb: [['dr', 'cash', 'To Bank A/c', 4000, true], ['cr', 'bank', 'By Cash A/c', 4000, true]]}),
        C('2026-06-25', 'Paid rent in cash ₹5,500', {cb: [['cr', 'cash', 'By Rent A/c', 5500]]}),
        C('2026-06-28', 'Bank charged interest on overdraft ₹650', {cb: [['cr', 'bank', 'By Interest on Overdraft A/c', 650]]}),
        C('2026-06-29', 'Bose’s cheque dishonoured', {cb: [['cr', 'bank', 'By Bose (cheque dishonoured)', 15000]]})]},
    {id: 'b3', kind: 'day', book: 'P', who: 'Vidya Book Depot', month: 'April 2026', start: '2026-04-01', note: 'notes 11.2, Illustration 1 — Purchases Book with trade discount',
      rows: [C('2026-04-02', 'Bought from Orient Publishers (Inv. 4512) 100 copies Accountancy XI @ ₹450 and 80 copies Business Studies XI @ ₹380, trade discount 10%', {day: {book: 'P', party: 'Orient Publishers', ref: '4512', items: [['Accountancy XI', 100, 450], ['Business Studies XI', 80, 380]], td: 10}}),
        C('2026-04-08', 'Bought 50 atlases @ ₹300 for cash from Navneet & Sons', {goes: 'CB'}),
        C('2026-04-15', 'Bought from Kalyani Publishers (Inv. 893) 60 copies Economics XI @ ₹420, trade discount 5%', {day: {book: 'P', party: 'Kalyani Publishers', ref: '893', items: [['Economics XI', 60, 420]], td: 5}}),
        C('2026-04-22', 'Bought a steel almirah on credit from Shree Furniture Mart ₹12,000', {goes: 'JP', jp: {lines: [['Furniture A/c', 'dr', 12000], ['Shree Furniture Mart', 'cr', 12000]], narration: 'almirah bought on credit from Shree Furniture Mart'}}),
        C('2026-04-28', 'Bought from Orient Publishers (Inv. 4630) 40 copies English Reader @ ₹250, trade discount 10%', {day: {book: 'P', party: 'Orient Publishers', ref: '4630', items: [['English Reader', 40, 250]], td: 10}})]},
    {id: 'b4', kind: 'day', book: 'S', who: 'Vidya Book Depot', month: 'April 2026', start: '2026-04-01', note: 'notes 11.3, Illustration 2 — Sales Book with trade discount',
      rows: [C('2026-04-10', 'Sold to Bright Public School (Inv. 51) 50 Accountancy XI @ ₹520 and 30 Business Studies XI @ ₹440, trade discount 5%', {day: {book: 'S', party: 'Bright Public School', ref: '51', items: [['Accountancy XI', 50, 520], ['Business Studies XI', 30, 440]], td: 5}}),
        C('2026-04-18', 'Sold to Gyan Coaching Centre (Inv. 52) 40 Economics XI @ ₹480', {day: {book: 'S', party: 'Gyan Coaching Centre', ref: '52', items: [['Economics XI', 40, 480]]}}),
        C('2026-04-20', 'Cash sales ₹8,500', {goes: 'CB'}),
        C('2026-04-26', 'Sold an old computer to Ravi on credit ₹9,000', {goes: 'JP', jp: {lines: [['Ravi', 'dr', 9000], ['Computers A/c', 'cr', 9000]], narration: 'old computer sold to Ravi on credit'}}),
        C('2026-04-29', 'Sold to Bright Public School (Inv. 53) 20 English Reader @ ₹300, trade discount 5%', {day: {book: 'S', party: 'Bright Public School', ref: '53', items: [['English Reader', 20, 300]], td: 5}})]},
    {id: 'b5', kind: 'petty', who: 'Sharma & Sons', month: 'April 2026', start: '2026-04-01', imprest: 5000, note: 'notes 10.5, Illustration 5 — analytical petty cash book',
      cols: ['Postage & Courier', 'Stationery', 'Conveyance & Cartage', 'Refreshment', 'Misc.'],
      rows: [['2026-04-02', 'Postage stamps', 0, 120], ['2026-04-03', 'Courier charges', 0, 250], ['2026-04-05', 'Taxi fare to manager', 2, 380], ['2026-04-06', 'Printer paper and pens', 1, 460],
        ['2026-04-08', 'Tea & snacks for staff meeting', 3, 310], ['2026-04-10', 'Cartage on goods sold', 2, 540], ['2026-04-13', 'Repair of office chair', 4, 450], ['2026-04-16', 'Auto fare', 2, 160],
        ['2026-04-19', 'Envelopes and files', 1, 290], ['2026-04-22', 'Speed post', 0, 175], ['2026-04-25', 'Coffee for visitors', 3, 220], ['2026-04-28', 'Cleaning charges', 4, 300], ['2026-04-30', 'Newspapers', 4, 180]]},
  ];
  /* "Which book?" — the notes' Illustration 8 list: [transaction, book, why]. Books: CB, P, S, PR, SR, JP, PC. */
  const SB_WHICH = [
    ['Purchased goods on credit from Anil', 'P', 'Credit + goods → Purchases Book.'],
    ['Purchased goods for cash', 'CB', 'A cash transaction → Cash Book, even for goods.'],
    ['Purchased machinery on credit from Sunil Engg.', 'JP', 'Credit, but an asset, not goods → Journal Proper.'],
    ['Sold goods on credit to Bina', 'S', 'Credit + goods → Sales Book.'],
    ['Sold goods and received payment by UPI', 'CB', 'Money received into the bank → Cash Book (bank column).'],
    ['Sold an old car on credit to Dev', 'JP', 'An old asset, not goods → Journal Proper.'],
    ['Returned goods to Anil (bought on credit)', 'PR', 'Goods bought on credit sent back → Purchases Return Book (debit note).'],
    ['Bina returned goods (sold on credit)', 'SR', 'Goods sold on credit come back → Sales Return Book (credit note).'],
    ['Goods returned by a cash customer; cash refunded', 'CB', 'Cash is paid back → Cash Book.'],
    ['Received a cheque from Bina and deposited it', 'CB', 'Bank column of the Cash Book.'],
    ['Withdrew cash from the bank for office use', 'CB', 'Both columns of the Cash Book, marked C (contra).'],
    ['Goods withdrawn by the proprietor for personal use', 'JP', 'No cash moves and it is not a sale → Journal Proper.'],
    ['Postage stamps bought by the petty cashier', 'PC', 'A small recurring payment → Petty Cash Book.'],
    ['Bad debts written off', 'JP', 'An adjustment with no cash → Journal Proper.'],
    ['Discount allowed to a debtor', 'JP', 'No three-column cash book in the syllabus → the discount goes through the Journal Proper.'],
    ['Depreciation on machinery', 'JP', 'An adjustment → Journal Proper.'],
    ['Cheque received from Bina dishonoured', 'CB', 'The bank column is credited → Cash Book.'],
    ['Goods lost by fire', 'JP', 'No cash, not a sale → Journal Proper.'],
    ['Bought stationery for the office on credit', 'JP', 'Credit, but not goods for resale → Journal Proper.'],
    ['Opening balances of assets and liabilities', 'JP', 'The opening entry is passed in the Journal Proper.'],
  ];

  /* Chapter 12 — GST. Classic problems (rupees), the notes' Illustrations 1–5; AU.gst.solveCase works them.
     Rows: {date, text, kind, party, acc, mode, list|amount, td, extra, rate, inter}. `ask` (optional) names the figures asked. */
  const GR = (date, text, o) => Object.assign({date, text}, o);
  const GST_CASES = [
    {id: 'g1', kind: 'month', who: 'Ravi Traders, Chennai (Tamil Nadu)', month: 'April 2026', end: '2026-04-30', note: 'notes 12.10, Illustration 1 — intra-State: goods, an expense and an asset',
      rows: [GR('2026-04-02', 'Purchased goods from Kumar & Co., Madurai for ₹2,00,000 on credit (GST 18%)', {kind: 'purchase', party: 'Kumar & Co.', amount: 200000, rate: 18}),
        GR('2026-04-08', 'Sold goods to Meena Stores, Salem for ₹3,00,000 on credit (GST 18%)', {kind: 'sale', party: 'Meena Stores', amount: 300000, rate: 18}),
        GR('2026-04-12', 'Paid rent of shop ₹40,000 by cheque, landlord in Chennai (GST 18%)', {kind: 'expense', acc: 'Rent A/c', mode: 'bank', amount: 40000, rate: 18}),
        GR('2026-04-18', 'Bought office furniture from Wood Works, Chennai for ₹50,000, paid by cheque (GST 18%)', {kind: 'asset', acc: 'Furniture A/c', mode: 'bank', amount: 50000, rate: 18}),
        GR('2026-04-22', 'Sold packaged food items for cash ₹80,000 (GST 5%)', {kind: 'sale', mode: 'cash', amount: 80000, rate: 5})]},
    {id: 'g2', kind: 'month', who: 'Gupta Enterprises, Delhi', month: 'May 2026', end: '2026-05-31', note: 'notes 12.10, Illustration 2 — intra- and inter-State, the set-off order',
      rows: [GR('2026-05-01', 'Purchased goods from Rathore Traders, Jaipur (Rajasthan) ₹4,00,000 on credit', {kind: 'purchase', party: 'Rathore Traders', amount: 400000, rate: 18, inter: true}),
        GR('2026-05-05', 'Purchased goods from Bansal & Co., Delhi ₹1,00,000 on credit', {kind: 'purchase', party: 'Bansal & Co.', amount: 100000, rate: 18}),
        GR('2026-05-10', 'Sold goods to Awadh Stores, Lucknow (U.P.) ₹3,00,000 on credit', {kind: 'sale', party: 'Awadh Stores', amount: 300000, rate: 18, inter: true}),
        GR('2026-05-16', 'Sold goods to Khanna Bros., Delhi ₹2,50,000 on credit', {kind: 'sale', party: 'Khanna Bros.', amount: 250000, rate: 18}),
        GR('2026-05-20', 'Paid an advertisement bill (Delhi agency) ₹20,000 by cheque', {kind: 'expense', acc: 'Advertisement A/c', mode: 'bank', amount: 20000, rate: 18})], extra: 'GST 18% on all items.'},
    {id: 'g3', kind: 'month', who: 'Sharma & Sons, Pune (Maharashtra)', month: 'June 2026', end: '2026-06-30', note: 'notes 12.10, Illustration 3 — trade discount, returns, an asset, drawings and free samples',
      rows: [GR('2026-06-03', 'Purchased goods from Patil Bros., Nashik, list price ₹1,20,000 at 10% trade discount, on credit', {kind: 'purchase', party: 'Patil Bros.', list: 120000, td: 10, rate: 18}),
        GR('2026-06-05', 'Paid cartage on the above purchase ₹1,500 in cash to an unregistered transporter (no GST)', {kind: 'plain', acc: 'Carriage Inward A/c', mode: 'cash', amount: 1500, narration: 'cartage on purchases paid'}),
        GR('2026-06-08', 'Returned goods (net invoice value) ₹8,000 to Patil Bros.', {kind: 'purchaseReturn', party: 'Patil Bros.', amount: 8000, rate: 18}),
        GR('2026-06-12', 'Sold goods to Verma Traders, Indore (M.P.), list price ₹2,00,000 at 15% trade discount, on credit', {kind: 'sale', party: 'Verma Traders', list: 200000, td: 15, rate: 18, inter: true}),
        GR('2026-06-14', 'Paid freight on sales (courier, Pune) ₹4,000 + GST by cheque', {kind: 'expense', acc: 'Carriage Outward A/c', mode: 'bank', amount: 4000, rate: 18}),
        GR('2026-06-15', 'Verma Traders returned goods of net value ₹10,000', {kind: 'salesReturn', party: 'Verma Traders', amount: 10000, rate: 18, inter: true}),
        GR('2026-06-20', 'Purchased a computer for the office from Bengaluru (Karnataka) ₹60,000, paid by cheque', {kind: 'asset', acc: 'Computer A/c', mode: 'bank', amount: 60000, rate: 18, inter: true}),
        GR('2026-06-25', 'Proprietor took goods costing ₹5,000 for personal use (ITC had been claimed)', {kind: 'drawings', amount: 5000, rate: 18}),
        GR('2026-06-28', 'Goods costing ₹3,000 distributed as free samples (ITC had been claimed)', {kind: 'samples', amount: 3000, rate: 18})], extra: 'GST 18% on all items.'},
    {id: 'g4', kind: 'month', who: 'Singh Electricals, Chandigarh', month: 'July 2026', utgst: true, noSetoff: true, note: 'notes 12.10, Illustration 5 — UTGST and a cash discount',
      rows: [GR('2026-07-04', 'Sold goods for ₹50,000 to Arora & Co., Chandigarh on credit (GST 18%)', {kind: 'sale', party: 'Arora & Co.', amount: 50000, rate: 18}),
        GR('2026-07-14', 'Arora & Co. paid the amount by cheque and was allowed a cash discount of ₹1,000', {kind: 'receipt', party: 'Arora & Co.', mode: 'bank', amount: 58000, discount: 1000})],
      ask: [['Amount debited to Arora & Co. on 4 July', 'rows.0.total'], ['Output UTGST charged', 'output.S'], ['Amount of the cheque received', 'rows.1.amount']]},
    {id: 'g5', kind: 'chain', who: 'A supply chain, Tamil Nadu → Karnataka', rate: 18, note: 'notes 12.10, Illustration 4 — GST through a supply chain',
      stages: [{who: 'Manufacturer, Chennai', from: 'Tamil Nadu', to: 'Tamil Nadu', buyer: 'a wholesaler in Coimbatore', value: 100000},
        {who: 'Wholesaler, Coimbatore', from: 'Tamil Nadu', to: 'Karnataka', buyer: 'a retailer in Mysuru', value: 130000},
        {who: 'Retailer, Mysuru', from: 'Karnataka', to: 'Karnataka', buyer: 'a consumer in Mysuru', value: 150000}]},
  ];
  /* "Which GST?" — places: [city, State/UT, kind] — kind 'S' a State, 'L' a UT with legislature (levies SGST), 'U' a UT without (UTGST) */
  const GST_PLACES = [['Chennai', 'Tamil Nadu', 'S'], ['Madurai', 'Tamil Nadu', 'S'], ['Coimbatore', 'Tamil Nadu', 'S'], ['Bengaluru', 'Karnataka', 'S'], ['Mysuru', 'Karnataka', 'S'],
    ['Mumbai', 'Maharashtra', 'S'], ['Pune', 'Maharashtra', 'S'], ['Nashik', 'Maharashtra', 'S'], ['Delhi', 'Delhi', 'L'], ['Noida', 'Uttar Pradesh', 'S'], ['Lucknow', 'Uttar Pradesh', 'S'],
    ['Kanpur', 'Uttar Pradesh', 'S'], ['Gurugram', 'Haryana', 'S'], ['Jaipur', 'Rajasthan', 'S'], ['Indore', 'Madhya Pradesh', 'S'], ['Kochi', 'Kerala', 'S'], ['Kolkata', 'West Bengal', 'S'],
    ['Hyderabad', 'Telangana', 'S'], ['Puducherry', 'Puducherry', 'L'], ['Chandigarh', 'Chandigarh', 'U'], ['Port Blair', 'Andaman & Nicobar Islands', 'U'], ['Leh', 'Ladakh', 'U'], ['Daman', 'Dadra & Nagar Haveli and Daman & Diu', 'U']];
  /* "ITC or not?" — [situation, allowed?, why] */
  const GST_ITC = [
    ['GST paid on goods bought for resale', true, 'Goods used in business — the input tax is set off against output tax.'],
    ['GST paid on the shop rent', true, 'A service used in business — ITC is available (Rent A/c is debited without the GST).'],
    ['GST paid on office furniture', true, 'Capital goods used in business — ITC is available.'],
    ['GST on a courier bill for sending goods to customers', true, 'An input service of the business.'],
    ['GST paid on an advertisement bill', true, 'An input service used for the business.'],
    ['Goods (ITC already claimed) taken by the proprietor for personal use', false, 'Drawings: the ITC is reversed — Drawings A/c is debited with cost + GST.'],
    ['Goods (ITC already claimed) given away as free samples', false, 'Free samples: the ITC is reversed — Advertisement A/c is debited with cost + GST.'],
    ['Goods (ITC already claimed) destroyed by fire', false, 'Goods lost or destroyed: the ITC is reversed.'],
    ['Goods given to charity', false, 'Not in furtherance of business — the ITC is reversed.'],
    ['GST on food and beverages for a staff party', false, 'A blocked credit under the GST law.'],
    ['GST on a motor car for the owner', false, 'Motor cars are generally a blocked credit.'],
    ['GST on a club membership', false, 'A blocked credit.'],
    ['GST paid on a purchase invoice from a registered supplier who has filed his return', true, 'All conditions met: tax invoice, goods received, supplier has paid the tax.'],
    ['Freight paid separately to an unregistered transporter', false, 'No GST is charged, so there is no input tax to claim — it is a plain expense.'],
  ];

  /* ---------- Bank Reconciliation Statement (Chapter 13) — the notes' Illustrations 1–8 and the case study (rupees).
     kind 'brs': from 'cb'|'pb', bal (+ favourable, − overdraft), items [{kind, amt | of+done | actual+recorded, text, party, acc}], amend.
     kind 'extract': cb {open, rows [{date, side, p, amt, ref}]}, pb {open, rows [{date, p, wd|dep, ref, kind}]} — notes 13.6. */
  const BI = (kind, text, o) => Object.assign({kind, text}, o);
  const BRS_CASES = [
    {id: 'b1', kind: 'brs', who: 'Arun & Co.', date: '2026-03-31', from: 'cb', bal: 48500, format: 'addless', note: 'notes 13.6, Illustration 1 — from a favourable cash book balance',
      items: [BI('unpresented', 'Cheques issued ₹15,600 had not been presented for payment till 31st March.', {amt: 15600}),
        BI('uncollected', 'Cheques deposited ₹22,400 had not been collected by the bank.', {amt: 22400}),
        BI('charges', 'Bank charges of ₹350 were debited by the bank.', {amt: 350}),
        BI('interestCr', 'Interest of ₹1,200 was credited by the bank.', {amt: 1200}),
        BI('directDeposit', 'A customer deposited ₹8,000 directly into the bank account.', {amt: 8000, party: 'Customer'}),
        BI('standing', 'Bank paid insurance premium of ₹4,500 as per standing instructions.', {amt: 4500, acc: 'Insurance Premium A/c'})]},
    {id: 'b2', kind: 'brs', who: 'Neha Traders', date: '2026-03-31', from: 'pb', bal: 62750, note: 'notes 13.6, Illustration 2 — from a favourable pass book balance, part-cleared cheques',
      items: [BI('uncollected', 'Cheques of ₹18,000 were deposited in March, but only ₹11,500 were credited by the bank before 31st March.', {of: 18000, done: 11500}),
        BI('unpresented', 'Cheques of ₹25,000 were issued in March, of which ₹9,800 were presented before 31st March.', {of: 25000, done: 9800}),
        BI('dividend', 'Dividend of ₹2,400 collected by the bank was not entered in the cash book.', {amt: 2400}),
        BI('charges', 'Bank charges ₹180 were not recorded in the cash book.', {amt: 180}),
        BI('dishonour', 'A cheque of ₹3,000 deposited was dishonoured; no entry in the cash book.', {amt: 3000, party: 'Customer'}),
        BI('standing', 'Electricity bill of ₹2,600 was paid by the bank under standing instructions.', {amt: 2600, acc: 'Electricity A/c'})]},
    {id: 'b3', kind: 'brs', who: 'Patel Brothers', date: '2026-03-31', from: 'cb', bal: -36000, note: 'notes 13.6, Illustration 3 — overdraft as per cash book',
      items: [BI('unpresented', 'Cheques issued ₹14,000 were not presented for payment till 31st March.', {amt: 14000}),
        BI('uncollected', 'Cheques of ₹9,500 deposited were not collected till 31st March.', {amt: 9500}),
        BI('interestOD', 'Interest on overdraft ₹2,100 was debited in the pass book only.', {amt: 2100}),
        BI('charges', 'Bank charges ₹250 were debited in the pass book only.', {amt: 250}),
        BI('billCollected', 'A bill receivable of ₹6,000 was collected by the bank directly.', {amt: 6000}),
        BI('payWrong', 'A cheque of ₹4,200 issued to a supplier was recorded in the cash book as ₹2,400.', {actual: 4200, recorded: 2400, party: 'Supplier'})]},
    {id: 'b4', kind: 'brs', who: 'Rao & Sons', date: '2026-03-31', from: 'pb', bal: -45000, note: 'notes 13.6, Illustration 4 — overdraft as per pass book, with errors',
      items: [BI('uncollected', 'Cheques deposited ₹21,000 were not credited by the bank till 31st March.', {amt: 21000}),
        BI('unpresented', 'Cheques issued ₹16,500 were not presented for payment.', {amt: 16500}),
        BI('interestOD', 'Interest on overdraft ₹3,200 was debited in the pass book only.', {amt: 3200}),
        BI('interestCr', 'Bank credited ₹1,500 as interest on investments; not entered in the cash book.', {amt: 1500, acc: 'Interest on Investments A/c'}),
        BI('bankTwice', 'A cheque of ₹2,000 issued by the firm was debited twice in the pass book.', {amt: 2000}),
        BI('drUnder', 'The debit side of the bank column of the cash book was cast short by ₹1,000.', {amt: 1000})]},
    {id: 'b5', kind: 'brs', who: 'Iyer Stores', date: '2026-03-31', from: 'cb', bal: 12000, note: 'notes 13.6, Illustration 5 — errors by the firm and the bank; the balance turns into an overdraft',
      items: [BI('unpresented', 'Cheques issued ₹28,000, of which ₹19,500 were presented before 31st March.', {of: 28000, done: 19500}),
        BI('uncollected', 'Cheques deposited ₹35,000, of which ₹20,000 were collected before 31st March.', {of: 35000, done: 20000}),
        BI('cashCol', 'A cheque of ₹5,600 received from a customer was entered in the cash column but was deposited into the bank.', {amt: 5600, party: 'Customer'}),
        BI('payWrong', 'A cheque of ₹3,400 issued to a supplier was entered in the cash book as ₹4,300.', {actual: 3400, recorded: 4300, party: 'Supplier'}),
        BI('bankWrongCr', 'The bank wrongly credited the firm with ₹2,000 belonging to another customer.', {amt: 2000}),
        BI('charges', 'Bank charges ₹600 were not recorded in the cash book.', {amt: 600}),
        BI('dishonour', 'A cheque of ₹15,000 (deposited in February) was dishonoured; not recorded in the cash book.', {amt: 15000, party: 'Customer'}),
        BI('drOver', 'The receipts (debit) side of the bank column was overcast by ₹500.', {amt: 500})]},
    {id: 'b6', kind: 'brs', who: 'Fernandes & Co.', date: '2026-03-31', from: 'cb', bal: 30500, amend: true, note: 'notes 13.6, Illustration 6 — amended cash book, then the BRS',
      items: [BI('unpresented', 'Cheques issued ₹12,000 not presented till 31st March.', {amt: 12000}),
        BI('uncollected', 'Cheques deposited ₹16,800 not collected till 31st March.', {amt: 16800}),
        BI('charges', 'Bank charges ₹450 not entered in the cash book.', {amt: 450}),
        BI('interestCr', 'Interest credited by the bank ₹1,350, not entered in the cash book.', {amt: 1350}),
        BI('dividend', 'Dividend collected by the bank ₹3,000, not entered in the cash book.', {amt: 3000}),
        BI('standing', 'Insurance premium ₹6,200 paid by the bank under standing instructions.', {amt: 6200, acc: 'Insurance Premium A/c'}),
        BI('dishonour', 'A cheque of ₹4,000 from Rohan deposited was dishonoured; no entry in the cash book.', {amt: 4000, party: 'Rohan'}),
        BI('crUnder', 'The payments (credit) side of the bank column was undercast by ₹200.', {amt: 200})]},
    {id: 'b7', kind: 'brs', who: 'Mehta Garments', date: '2026-03-31', from: 'cb', bal: -18000, amend: true, note: 'notes 13.6, Illustration 7 — amended cash book with an overdraft',
      items: [BI('interestOD', 'Interest on overdraft ₹1,800 was debited by the bank but not recorded in the cash book.', {amt: 1800}),
        BI('charges', 'Bank charges ₹200 were debited by the bank but not recorded in the cash book.', {amt: 200}),
        BI('directDeposit', 'A customer, Kapil, deposited ₹5,000 directly into the bank.', {amt: 5000, party: 'Kapil'}),
        BI('unpresented', 'Cheques issued ₹9,000 were not presented till 31st March.', {amt: 9000}),
        BI('uncollected', 'Cheques deposited ₹6,500 were not collected till 31st March.', {amt: 6500})]},
    {id: 'b8', kind: 'extract', who: 'Lakshmi Agencies', date: '2026-03-31', month: 'March 2026', note: 'notes 13.6, Illustration 8 — from extracts of both books (tick the matching items)',
      cb: {open: 20000, rows: [{date: '2026-03-03', side: 'cr', p: 'By Rent (chq 101)', amt: 5000, ref: '101'}, {date: '2026-03-06', side: 'dr', p: "To Sales (A's cheque)", amt: 8000, ref: 'A'},
        {date: '2026-03-10', side: 'cr', p: 'By D (chq 102)', amt: 7500, ref: '102'}, {date: '2026-03-14', side: 'dr', p: 'To B', amt: 6500, ref: 'B'},
        {date: '2026-03-25', side: 'cr', p: 'By E (chq 103)', amt: 3800, ref: '103'}, {date: '2026-03-29', side: 'dr', p: 'To C', amt: 4200, ref: 'C'}]},
      pb: {open: 20000, rows: [{date: '2026-03-05', p: 'Cheque no. 101', wd: 5000, ref: '101'}, {date: '2026-03-08', p: "A's cheque", dep: 8000, ref: 'A'},
        {date: '2026-03-13', p: 'Cheque no. 102', wd: 7500, ref: '102'}, {date: '2026-03-17', p: "B's cheque", dep: 6500, ref: 'B'},
        {date: '2026-03-24', p: 'Direct deposit by F', dep: 3000, kind: 'directDeposit', party: 'F'}, {date: '2026-03-28', p: 'Bank charges', wd: 150, kind: 'charges'},
        {date: '2026-03-31', p: 'Interest', dep: 420, kind: 'interestCr'}]}},
    {id: 'b9', kind: 'brs', who: 'Sun Traders', date: '2026-03-31', from: 'cb', bal: 40000, note: 'notes 13.7, case study — the BRS and the correct bank balance for the Balance Sheet',
      items: [BI('unpresented', 'A cheque of ₹9,000 issued to Ravi had not been presented.', {amt: 9000}),
        BI('uncollected', 'A cheque of ₹5,000 deposited was not yet cleared.', {amt: 5000}),
        BI('charges', 'The bank had debited ₹500 as charges.', {amt: 500}),
        BI('directDeposit', 'A customer had paid ₹3,000 directly into the bank.', {amt: 3000, party: 'Customer'})],
      extra: 'The bank statement showed ₹46,500 (Cr.).', ask: [['Balance as per pass book (Cr.)', 'result'], ['Correct bank balance for the Balance Sheet (amended cash book)', 'amendedClose']]},
  ];
  /* "Plus or Minus?" theory: [question, options, answer index, why] — notes 13.7 */
  const BRS_THEORY = [
    ['A Bank Reconciliation Statement is prepared by —', ['the bank', 'the account holder', 'the auditor', 'the Government'], 1, 'The firm (account holder) prepares it when it receives the pass book or bank statement.'],
    ['A debit balance in the pass book indicates —', ['a favourable balance', 'an overdraft', 'cash in hand', 'an error'], 1, 'The pass book is the bank’s copy: a debit balance means the customer owes the bank — an overdraft.'],
    ['Starting from the cash book balance, cheques deposited but not collected are —', ['added', 'deducted', 'ignored', 'shown in the amended cash book'], 1, 'The cash book already includes them; the pass book does not yet → deduct.'],
    ['Which item is NOT recorded in the amended cash book?', ['bank charges', 'interest credited by the bank', 'cheques issued but not presented', 'dishonour of a cheque'], 2, 'Unpresented cheques are already in the cash book — they stay in the BRS.'],
    ['Bank balance as per cash book ₹10,000; cheques issued but not presented ₹4,000. Balance as per pass book will be —', ['₹6,000', '₹14,000', '₹10,000', '₹4,000'], 1, '10,000 + 4,000 = ₹14,000: the bank has not paid the cheques yet.'],
    ['Overdraft as per pass book ₹5,000; bank charges ₹200 not in the cash book. Overdraft as per cash book —', ['₹5,200', '₹4,800', '₹5,000', '₹200'], 1, '−5,000 + 200 = −4,800: the cash book has not yet charged the ₹200, so its overdraft is smaller.'],
    ['A BRS is —', ['a ledger account', 'a subsidiary book', 'a statement', 'a part of the trial balance'], 2, 'It is a statement, not part of the double-entry system — nothing is posted from it.'],
    ['When the payment side of the bank column is overcast, starting from the cash book the amount is —', ['added', 'deducted', 'ignored', 'doubled'], 0, 'Payments too high → cash book balance too low → add to reach the pass book.'],
    ['Assertion: Bank charges are deducted from the cash book balance to find the pass book balance. Reason: Bank charges reduce the balance in the pass book but are not yet recorded in the cash book.', ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], 0, 'The reason is exactly why they are deducted.'],
    ['Assertion: A BRS is a part of the double-entry system. Reason: A BRS is prepared to explain the difference between the cash book and pass book balances.', ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], 3, 'A BRS is only a statement; the reason is true.'],
    ['Assertion: Unpresented cheques are a cause of difference. Reason: A cheque is recorded in the cash book at the time it is issued.', ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], 0, 'Recorded by the firm on issue, by the bank only on presentation — a timing difference.'],
    ['Assertion: Errors committed by the bank are corrected in the amended cash book. Reason: The amended cash book shows the correct bank balance for the Balance Sheet.', ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], 3, 'The firm never corrects the bank’s mistakes in its own books — they stay in the BRS.'],
    ['Is an overdraft a debit or a credit balance in the cash book?', ['a debit balance', 'a credit balance', 'either', 'no balance'], 1, 'Payments exceed receipts in the bank column — a credit balance.'],
    ['A cheque issued in February was presented in March. In the BRS of 31st March it is —', ['added', 'deducted', 'not a reconciling item', 'shown twice'], 2, 'Both books show it by 31st March; it was a reconciling item only in February’s BRS.'],
  ];

  /* ---------- Financial statements with adjustments (Chapter 19) — the notes' Problems 1–4 (rupees).
     tb: [name, amount, cls] (cls as in engine/adjust.js); adj: [{t, …, text}] — the adjustment as the question gives it. */
  const TBR = rows => rows.map(([name, amt, cls, tbName]) => Object.assign({name, amt, cls}, tbName ? {tb: tbName} : {}));
  const ADJ_CASES = [
    {id: 'f1', who: 'Mr. Arjun Mehta', note: 'notes 19.5, Problem 1 — outstanding, prepaid, accrued, advance, depreciation, interest on loan',
      tb: TBR([['Opening Stock', 45000, 'os'], ['Purchases', 285000, 'pur'], ['Sales Return', 7000, 'sret'], ['Wages', 26000, 'dexp'], ['Carriage Inwards', 5500, 'dexp'],
        ['Salaries', 42000, 'iexp'], ['Rent & Taxes', 18000, 'iexp'], ['Insurance', 4800, 'iexp'], ['Interest on Loan', 2000, 'iexp'], ['Repairs', 3700, 'iexp'], ['General Expenses', 6300, 'iexp'],
        ['Machinery', 120000, 'fa'], ['Furniture', 40000, 'fa'], ['Debtors', 78000, 'debtors'], ['Cash at Bank', 36600, 'ca'], ['Cash in Hand', 12400, 'ca'], ['Drawings', 30000, 'drw'],
        ['Capital', 183800, 'cap'], ['Sales', 452000, 'sales'], ['Purchases Return', 6000, 'pret'], ['Creditors', 54000, 'liab'], ['12% Loan', 50000, 'loan', '12% Loan (taken on 1-10-2025)'],
        ['Rent Received', 12000, 'inc'], ['Commission Received', 4500, 'inc']]),
      adj: [{t: 'cstock', amt: 61500, text: 'Closing stock ₹61,500.'}, {t: 'out', item: 'Wages', amt: 3000, text: 'Wages outstanding ₹3,000.'}, {t: 'out', item: 'Salaries', amt: 3500, text: 'Salaries outstanding ₹3,500.'},
        {t: 'pre', item: 'Insurance', amt: 1200, text: 'Insurance prepaid ₹1,200.'}, {t: 'intloan', item: '12% Loan', rate: 12, months: 6, text: 'Provide interest on loan for the period.'},
        {t: 'dep', item: 'Machinery', rate: 10, text: 'Depreciate machinery @10%.'}, {t: 'dep', item: 'Furniture', rate: 5, text: 'Depreciate furniture @5%.'},
        {t: 'acc', item: 'Commission Received', amt: 1500, text: 'Commission accrued but not received ₹1,500.'}, {t: 'adv', item: 'Rent Received', amt: 2000, text: 'Rent received includes ₹2,000 for April, 2026.'}],
      ask: [['Interest on loan outstanding', 'loanOut'], ['Closing capital', 'capClose']]},
    {id: 'f2', who: 'Ms. Neha Gupta', note: 'notes 19.5, Problem 2 — bad debts, provision for doubtful debts, provision for discount',
      tb: TBR([['Opening Stock', 52000, 'os'], ['Purchases', 310000, 'pur'], ['Wages', 22000, 'dexp'], ['Freight Inwards', 4000, 'dexp'], ['Power & Fuel', 9000, 'dexp'],
        ['Salaries', 48000, 'iexp'], ['Rent', 26000, 'iexp', 'Rent (for 13 months)'], ['Bad Debts', 3000, 'bd'], ['Discount Allowed', 2200, 'iexp'], ['Advertisement', 8800, 'iexp'], ['Office Expenses', 7000, 'iexp'],
        ['Building', 200000, 'fa'], ['Furniture', 25000, 'fa'], ['Debtors', 120000, 'debtors'], ['Cash at Bank', 41000, 'ca'], ['Cash in Hand', 6000, 'ca'], ['Drawings', 36000, 'drw'],
        ['Capital', 355300, 'cap'], ['Sales', 480000, 'sales'], ['Creditors', 62000, 'liab'], ['Provision for Doubtful Debts', 4500, 'pdd'], ['Discount Received', 3200, 'inc'], ['Bills Payable', 15000, 'liab']]),
      adj: [{t: 'cstock', amt: 68000, text: 'Closing stock ₹68,000.'}, {t: 'fbd', amt: 2000, text: 'Further bad debts ₹2,000.'}, {t: 'pdd', pct: 5, text: 'Maintain provision for doubtful debts @5% on debtors.'},
        {t: 'pdisc', pct: 2, text: 'Create provision for discount on debtors @2%.'}, {t: 'dep', item: 'Building', rate: 2.5, text: 'Depreciate building @2.5%.'}, {t: 'dep', item: 'Furniture', rate: 10, text: 'Depreciate furniture @10%.'},
        {t: 'pre', item: 'Rent', amt: 2000, note: '1 month', text: 'Rent paid is for 13 months.'}, {t: 'out', item: 'Salaries', amt: 4000, text: 'Salaries outstanding ₹4,000.'}, {t: 'out', item: 'Power & Fuel', amt: 1000, text: 'Power & fuel outstanding ₹1,000.'}],
      ask: [['Bad debts and provision charged to P&L', 'pddCharge'], ['Provision for discount on debtors', 'pdisc'], ['Debtors shown in the Balance Sheet', 'debtors']]},
    {id: 'f3', who: 'Mr. Vikram Rao', note: 'notes 19.5, Problem 3 — fire (partly insured), goods for personal use, free samples, interest on capital and drawings, manager’s commission after charging',
      tb: TBR([['Opening Stock', 60000, 'os'], ['Purchases', 360000, 'pur'], ['Sales Return', 8000, 'sret'], ['Wages', 30000, 'dexp'], ['Carriage Inwards', 6000, 'dexp'],
        ['Salaries', 54000, 'iexp'], ['Rent', 21000, 'iexp'], ['Advertisement', 9000, 'iexp'], ['Insurance', 6000, 'iexp'], ['General Expenses', 7200, 'iexp'],
        ['Plant & Machinery', 150000, 'fa'], ['Furniture', 30000, 'fa'], ['Debtors', 95000, 'debtors'], ['Cash at Bank', 52000, 'ca'], ['Cash in Hand', 10800, 'ca'], ['Drawings', 24000, 'drw'],
        ['Capital', 300000, 'cap', 'Capital (1-4-2025)'], ['Sales', 540000, 'sales'], ['Purchases Return', 10000, 'pret'], ['Creditors', 70000, 'liab'], ['Discount Received', 3000, 'inc']]),
      adj: [{t: 'cstock', amt: 72000, text: 'Closing stock ₹72,000.'}, {t: 'fire', cost: 15000, claim: 9000, text: 'Goods costing ₹15,000 were destroyed by fire; the insurance company admitted a claim of ₹9,000 (not yet received).'},
        {t: 'own', amt: 4000, text: 'Goods costing ₹4,000 were taken by the proprietor for personal use.'}, {t: 'samples', amt: 2500, as: 'Advertisement', text: 'Goods costing ₹2,500 were distributed as free samples.'},
        {t: 'intcap', pct: 6, text: 'Allow interest on capital @6% p.a.'}, {t: 'intdrw', amt: 1200, text: 'Charge interest on drawings ₹1,200.'},
        {t: 'dep', item: 'Plant & Machinery', rate: 10, text: 'Depreciate plant & machinery @10%.'}, {t: 'dep', item: 'Furniture', rate: 10, text: 'Depreciate furniture @10%.'},
        {t: 'mgr', pct: 5, basis: 'after', text: 'The manager is entitled to a commission of 5% on net profit after charging such commission.'}],
      ask: [["Manager's commission", 'mgr'], ['Closing capital', 'capClose']]},
    {id: 'f4', who: 'Sunrise Stores (Prop. Ritu Sharma)', note: 'notes 19.5, Problem 4 — excess old provision, staff welfare, accrued interest, commission in advance, depreciation on an addition, manager’s commission before charging',
      tb: TBR([['Opening Stock', 48000, 'os'], ['Purchases', 270000, 'pur'], ['Sales Return', 5000, 'sret'], ['Wages', 20000, 'dexp'], ['Freight Inwards', 3000, 'dexp'],
        ['Salaries', 38000, 'iexp'], ['Rent', 16500, 'iexp', 'Rent (11 months)'], ['Carriage Outwards', 4000, 'iexp'], ['Repairs', 2440, 'iexp'], ['Bad Debts', 800, 'bd'],
        ['Machinery', 100000, 'fa'], ['Furniture', 15000, 'fa'], ['10% Investments', 40000, 'inv', '10% Investments (1-4-2025)'], ['Debtors', 70000, 'debtors'], ['Cash at Bank', 30500, 'ca'], ['Cash in Hand', 8000, 'ca'], ['Drawings', 27000, 'drw'],
        ['Capital', 216240, 'cap'], ['Sales', 410000, 'sales'], ['Purchases Return', 3000, 'pret'], ['Creditors', 45000, 'liab'], ['Provision for Doubtful Debts', 6000, 'pdd'],
        ['Commission Received', 6000, 'inc'], ['Interest on Investments', 2000, 'inc'], ['Bills Payable', 10000, 'liab']]),
      adj: [{t: 'cstock', amt: 56000, text: 'Closing stock ₹56,000.'}, {t: 'fbd', amt: 1000, text: 'Write off further bad debts ₹1,000.'}, {t: 'pdd', pct: 4, text: 'Maintain provision for doubtful debts @4% on debtors.'},
        {t: 'samples', amt: 3000, as: 'Staff Welfare', text: 'Goods costing ₹3,000 were distributed among the staff as staff welfare.'}, {t: 'adv', item: 'Commission Received', amt: 1500, text: 'Commission received includes ₹1,500 received in advance.'},
        {t: 'acc', item: 'Interest on Investments', amt: 2000, text: 'Interest on investments for the second half-year is due but not received.'},
        {t: 'dep', item: 'Machinery', rate: 10, add: {amt: 20000, months: 6}, text: 'Depreciate machinery @10% p.a. — machinery of ₹20,000 was purchased on 1st October, 2025.'}, {t: 'dep', item: 'Furniture', rate: 10, text: 'Depreciate furniture @10%.'},
        {t: 'out', item: 'Rent', amt: 1500, note: '1 month', text: 'Rent for March, 2026 is outstanding.'}, {t: 'mgr', pct: 10, basis: 'before', text: 'The manager is entitled to a commission of 10% on net profit before charging such commission.'}],
      ask: [['Excess old provision credited to P&L', 'pddExcess'], ["Manager's commission", 'mgr']]},
  ];
  /* "Where does it go?" theory: [question, options, answer index, why] — notes 19.6 */
  const ADJ_THEORY = [
    ['Outstanding wages are shown —', ['as an asset', 'added to wages in the Trading A/c and as a liability', 'deducted from wages', 'only in the P&L A/c'], 1, 'Wages are a direct expense; what is still owed is a current liability.'],
    ['Prepaid insurance is a —', ['current liability', 'current asset', 'fixed asset', 'income'], 1, 'The business will get the insurance cover next year — it is something the business owns.'],
    ['When closing stock appears in the Trial Balance it is shown —', ['in the Trading A/c only', 'in the Balance Sheet only', 'in both', 'nowhere'], 1, 'Inside the TB it has already been adjusted against purchases — one effect only.'],
    ['NP before manager’s commission ₹1,32,000; commission 10% of NP after charging it. Commission =', ['₹13,200', '₹12,000', '₹11,880', '₹14,520'], 1, '1,32,000 × 10/110 = 12,000; check 10% of 1,20,000 = 12,000.'],
    ['Goods withdrawn by the proprietor are credited to —', ['Sales A/c', 'Drawings A/c', 'Purchases A/c', 'Capital A/c'], 2, 'Drawings A/c Dr. To Purchases A/c, at cost — the goods were never sold.'],
    ['Provision for discount on debtors is calculated on debtors after deducting —', ['nothing', 'further bad debts only', 'further bad debts and the provision for doubtful debts', 'creditors'], 2, 'Only good debtors will pay early and earn a discount.'],
    ['Goods costing ₹10,000 lost by fire; claim admitted ₹7,000. Amount debited to P&L A/c —', ['₹10,000', '₹7,000', '₹3,000', 'Nil'], 2, 'Only the loss not covered by the insurance claim goes to P&L.'],
    ['Free samples distributed are debited to —', ['Purchases A/c', 'Advertisement A/c', 'Sales A/c', 'Drawings A/c'], 1, 'Samples are given to advertise the goods.'],
    ['Interest on drawings is —', ['debited to P&L', 'credited to P&L and deducted from capital', 'added to capital', 'a liability'], 1, 'An income of the business, charged to the owner.'],
    ['Income received in advance is shown as —', ['an asset', 'a liability', 'an income', 'a deduction from capital'], 1, 'The business still owes the service for it.'],
    ['Assertion: Prepaid expenses are shown on the assets side. Reason: The business is entitled to receive services in the next year against them.', ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], 0, 'The right to a future service is an asset.'],
    ['Assertion: Closing stock given in the TB is credited to the Trading A/c. Reason: In such a case, purchases have already been adjusted for closing stock.', ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], 3, 'Inside the TB it goes to the Balance Sheet only.'],
    ['Assertion: Interest on capital reduces net profit but does not change the closing capital. Reason: Interest on capital is debited to P&L A/c and credited to Capital A/c.', ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], 0, 'What comes off the profit is added straight back to capital.'],
    ['Assertion: Goods lost by fire are credited to the Trading A/c. Reason: Gross profit should show the result of normal trading operations only.', ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'], 0, 'The abnormal loss is taken out of Trading and shown in P&L.'],
    ['Meera Stores showed NP ₹1,20,000 but ignored: salaries outstanding ₹6,000; rent prepaid ₹2,000; interest accrued ₹1,500; depreciation ₹9,000; commission ₹3,000 relating to next year included. Correct NP =', ['₹1,05,500', '₹1,11,500', '₹1,20,000', '₹99,500'], 0, '1,20,000 − 6,000 + 2,000 + 1,500 − 9,000 − 3,000 = 1,05,500.'],
    ['Debtors ₹82,000; bad debts ₹1,500 and old PDD ₹3,000 in the TB; further bad debts ₹2,000; PDD @5%. Charge to P&L =', ['₹4,500', '₹7,500', '₹3,500', '₹6,100'], 0, 'New PDD = 5% × 80,000 = 4,000; 1,500 + 2,000 + 4,000 − 3,000 = 4,500.'],
  ];

  const load = (list, biz) => { const b = biz || new AU.Business({name: 'ABC Traders', owner: 'You'}); list.forEach(t => { const r = b.add(t.action, t.params, {date: t.date, assumptions: t.assumptions}); if (!r.ok) throw new AU.AUError(r.error); }); return b; };

  AU.packs = AU.packs || {};
  AU.packs.class11 = {
    id: 'class11', title: 'CBSE Class 11 — ABC Traders', business: {name: 'ABC Traders', type: 'Sole proprietorship', fy: '2026-27'},
    ABC_DEMO, FIRST_FLOW, load, EQ_STORY, EQ_TRY, DRCR, DRCR_LEVELS, DRCR_ACCOUNTS, TB_CASES, STUDIO_DEMO, RECT_CASES, rectBooks, DEP_CASES, PR_CASES, PR_KINDS, PR_CLASSIFY, SB_CASES, SB_WHICH, GST_CASES, GST_PLACES, GST_ITC, BRS_CASES, BRS_THEORY, ADJ_CASES, ADJ_THEORY,
    /** a fresh business with a question's setup done; returns {biz, r} where r is the asked transaction's result */
    drcrRun(q) {
      const b = new AU.Business({name: 'Practice', owner: 'You'});
      q.setup.forEach(([a, p]) => { const r = b.add(a, p); if (!r.ok) throw new AU.AUError(r.error); });
      return {biz: b, r: b.add(q.action, q.params)};
    },
    /* what the owner should take away from each kind of transaction (CEO view, short and practical) */
    ceo: {
      capital: 'Owner\'s money is now the business\'s money. Capital is what the business owes the owner — the starting fuel.',
      drawCash: 'Money taken home is not an expense. It reduces what the business owes you, and leaves less cash to run the business.',
      drawGoods: 'Goods taken home are drawings at cost — they leave the purchases figure, not the sales figure.',
      buyGoods: 'Goods bought for resale. Profit comes only when they are sold — and on credit, a supplier now has to be paid.',
      sellGoods: 'A sale is revenue, but on credit it is not cash yet. The profit is the sale value minus what the goods cost.',
      purchaseReturn: 'Returning goods cuts what you owe the supplier and reduces your purchases.',
      salesReturn: 'Goods coming back undo part of a sale: revenue falls, and the customer owes less.',
      buyAsset: 'Cash turned into a long-term asset. Total assets stay the same, but less cash is free for daily needs.',
      payExpense: 'An expense is used up in running the business. It lowers profit and the owner\'s claim.',
      receiveIncome: 'Extra income raises profit, and with it what the business owes the owner.',
      receiveFromDebtor: 'Collecting from customers turns a promise into cash. No new income — that was counted at the sale.',
      payCreditor: 'Paying a supplier settles an obligation. Cash falls, and so does what the business owes.',
      takeLoan: 'Borrowed money is cash with a duty attached: it must be repaid, usually with interest.',
      repayLoan: 'Repaying a loan lowers both cash and the debt. It is not an expense — interest is.',
      payInterest: 'Interest is the cost of borrowing — an expense that lowers profit.',
      deposit: 'Cash moved to the bank: safer, but the business is not richer. A contra entry — both sides are your own money.',
      withdraw: 'Cash taken from the bank for the office: a contra entry, total money unchanged.',
      chargeDepreciation: 'Depreciation is the part of an asset used up this year. No cash leaves — but profit falls, and the asset is shown at less in the Balance Sheet.',
      sellAsset: 'Selling an old asset brings cash; only the difference from its book value is a profit or loss. It is not a sale of goods.',
      writeOffBadDebt: 'A customer who cannot pay is a loss, not a sale reversed: profit falls and the debtor disappears. No cash moves.',
      recoverBadDebt: 'Money from a debt written off earlier is an income now — the customer’s account was closed, so it is not credited to them.',
      closingStock: 'The unsold goods at cost. Without this count, profit cannot be measured fairly.',
    },
    notes: {
      equation: 'site/read/acc/ch05-detail.html', drcr: 'site/read/acc/ch06-detail.html', journal: 'site/read/acc/ch08-detail.html',
      ledger: 'site/read/acc/ch09-detail.html', cashbook: 'site/read/acc/ch10-detail.html', daybooks: 'site/read/acc/ch11-detail.html', gst: 'site/read/acc/ch12-detail.html', brs: 'site/read/acc/ch13-detail.html', adjust: 'site/read/acc/ch19-detail.html', tb: 'site/read/acc/ch14-detail.html', statements: 'site/read/acc/ch18-detail.html',
    },
  };
});
