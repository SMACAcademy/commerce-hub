/* Accounting Universe — Exam Practice pack (Class 11, all chapters), built around the mistakes students make.
   AU.exam.MISTAKES  id → {t: the mistake, fix: how to avoid it, ch, go: the lab route to practise it}
   AU.exam.NUM       numeric question generators: key → {ch, unit, title, make(r)} where make returns
                     {q, p (the parameters, for tests/expected_exam.py), ans (rupees), wrong: [[value, mistakeId], …], steps: [...]}.
                     A typed answer equal to a "wrong" value is diagnosed as that mistake.
   AU.exam.num(key, seed) one numeric question, reproducible; every answer is in whole rupees and differs from every wrong value.
   AU.exam.TRAPS     objective questions written around a trap: {id, ch, unit, type: 'MCQ' | 'Assertion–Reason', q, opts: [[text, why-wrong]], a, why, m}
                     (m = the mistake the trap is about). Chapters are numbered as in the notes (T.S. Grewal order). */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const G = () => AU.gen;
  const between = (r, lo, hi) => lo + (hi - lo) * r(), pick = (r, a) => a[Math.floor(r() * a.length)];
  const hash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
  const R = v => '₹' + AU.money.format(Math.round(v * 100));
  const MON = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March'];

  const MISTAKES = {
    'eq-add-liab': {t: 'Added liabilities to assets to find capital', fix: 'Capital = Assets − Liabilities. Liabilities are outsiders’ claims; they are deducted.', ch: '5', go: '#/equation'},
    'eq-sale-whole': {t: 'Took the whole sale price as the increase in capital', fix: 'Selling goods changes capital only by the profit (sale price − cost); the cost comes off the stock.', ch: '5', go: '#/equation'},
    'dep-install': {t: 'Left installation / cartage out of the cost of the asset', fix: 'Every cost to bring an asset to working condition is part of its cost — and depreciated.', ch: '15', go: '#/depreciation'},
    'dep-scrap': {t: 'Ignored the scrap (residual) value under SLM', fix: 'SLM = (Cost − Scrap value) ÷ Useful life.', ch: '15', go: '#/depreciation'},
    'dep-fullyear': {t: 'Charged a full year on an asset bought during the year', fix: '“p.a.” → charge only for the months the asset was used in the year.', ch: '15', go: '#/depreciation'},
    'dep-wdv-cost': {t: 'Charged WDV depreciation on the original cost', fix: 'WDV: each year’s rate applies to the reduced (written-down) value, not the cost.', ch: '15', go: '#/depreciation'},
    'sale-ignore-dep': {t: 'Compared the sale price with the original cost', fix: 'Profit or loss on sale = Sale price − Book value (cost − depreciation till the date of sale).', ch: '15', go: '#/depreciation'},
    'pdd-base': {t: 'Calculated the provision before deducting further bad debts', fix: 'Debtors ladder: further bad debts first, then the % for doubtful debts on what is left.', ch: '19', go: '#/adjust'},
    'pdd-old': {t: 'Forgot to deduct the old provision', fix: 'P&L charge = Bad debts + Further bad debts + New provision − Old provision.', ch: '19', go: '#/provisions'},
    'pdd-bd': {t: 'Left the bad debts in the trial balance out of the charge', fix: 'The old provision absorbs this year’s bad debts too: include them in the charge.', ch: '19', go: '#/provisions'},
    'disc-base': {t: 'Calculated the provision for discount on all debtors', fix: 'Discount only on good debtors: Debtors − Further bad debts − Provision for doubtful debts.', ch: '19', go: '#/adjust'},
    'mgr-after': {t: 'Used rate/100 when the commission is “after charging” it', fix: '“After charging such commission” → NP before commission × rate ÷ (100 + rate).', ch: '19', go: '#/adjust'},
    'mgr-before': {t: 'Used rate/(100 + rate) when the commission is “before charging” it', fix: '“Before charging” → simply rate% of the NP before commission.', ch: '19', go: '#/adjust'},
    'int-drw-full': {t: 'Charged interest on drawings for the full year', fix: 'Drawings made evenly through the year → interest for an average of 6 months.', ch: '19', go: '#/adjust'},
    'loan-period': {t: 'Took a full year’s interest on a loan taken during the year', fix: 'Interest is due only from the date the loan was taken to the year end.', ch: '19', go: '#/adjust'},
    'loan-paid': {t: 'Forgot the interest already paid (in the trial balance)', fix: 'Outstanding interest = Interest due for the period − Interest already paid.', ch: '19', go: '#/adjust'},
    'brs-sign': {t: 'Added an item that should be deducted (or the reverse)', fix: 'Ask for each item: because of it, is the other book’s balance more or less than the one I start from?', ch: '13', go: '#/brs'},
    'brs-od': {t: 'Treated an overdraft like a favourable balance', fix: 'An overdraft starts in the Minus column (or reverse every item if you write it as a positive figure).', ch: '13', go: '#/brs'},
    'gst-td': {t: 'Charged GST on the list price before trade discount', fix: 'Trade discount comes off first; GST is charged on the net (taxable) value.', ch: '12', go: '#/gst'},
    'gst-half': {t: 'Charged only CGST (half the rate) on an intra-State sale', fix: 'Intra-State: CGST + SGST, each half the rate — together the full rate.', ch: '12', go: '#/gst'},
    'op-np': {t: 'Deducted non-operating items to find operating profit', fix: 'Operating profit = Gross profit + operating income − operating expenses. Interest, losses by fire, profit on sale of assets are non-operating.', ch: '18', go: '#/statements'},
    'soa-drawings': {t: 'Forgot to add back drawings in the statement of affairs method', fix: 'Profit = Closing capital + Drawings − Additional capital − Opening capital.', ch: '20', go: '#/exam?ch=20'},
    'soa-addcap': {t: 'Added fresh capital instead of deducting it', fix: 'Fresh capital raised the closing capital without any profit — deduct it.', ch: '20', go: '#/exam?ch=20'},
    'rect-sign': {t: 'Moved profit the wrong way when correcting an error', fix: 'An expense wrongly capitalised raised the profit → correcting it lowers profit; an asset wrongly charged as expense lowered it → correcting raises it.', ch: '17', go: '#/rectify'},
    'adj-sign': {t: 'Added a prepaid amount (or deducted an outstanding one)', fix: 'Outstanding → add to the expense; prepaid → deduct from it.', ch: '19', go: '#/adjust'},
    'stock-total': {t: 'Compared total cost with total NRV instead of item by item', fix: 'Closing stock = lower of cost and net realisable value, applied item by item.', ch: '18', go: '#/statements'},
    'stock-cost': {t: 'Valued stock at cost even where NRV was lower', fix: 'Conservatism: lower of cost and NRV.', ch: '18', go: '#/statements'},
    'td-ignored': {t: 'Forgot the trade discount', fix: 'Trade discount is deducted on the invoice itself and never recorded in the books.', ch: '8', go: '#/journal'},
    'cd-on-list': {t: 'Calculated cash discount on the list price', fix: 'Cash discount is on the amount due — after trade discount.', ch: '8', go: '#/journal'},
    'petty-imprest': {t: 'Gave the petty cashier the whole imprest again', fix: 'Imprest system: reimburse exactly what was spent, so the float is back to the imprest.', ch: '10', go: '#/daybooks'},
    'gp-carriage-out': {t: 'Put carriage outwards in the Trading Account', fix: 'Carriage inwards (on purchases) → Trading; carriage outwards (on sales) → P&L.', ch: '18', go: '#/statements'},
    'gp-returns': {t: 'Forgot to deduct the returns', fix: 'Net sales = Sales − Sales returns; net purchases = Purchases − Purchases returns.', ch: '18', go: '#/statements'},
    // the objective traps
    'concepts': {t: 'Mixed up two accounting concepts', fix: 'Learn each concept by its one-line test: entity = owner is separate; going concern = will continue; matching = expenses with the revenue they earned; prudence = no gains early, all losses now…', ch: '3', go: '#/exam?ch=3'},
    'terms': {t: 'Confused two basic accounting terms', fix: 'Expense vs expenditure, gain vs income, debtor vs creditor, trade vs cash discount — define each in one line.', ch: '2', go: '#/exam?ch=2'},
    'cap-rev': {t: 'Confused capital and revenue items', fix: 'Capital = benefit for many years / buys or improves an asset; revenue = benefit used up this year / keeps it running.', ch: '18', go: '#/exam?ch=18'},
    'standards': {t: 'Confused AS, Ind AS or their applicability', fix: 'AS are issued by the ICAI; Ind AS are converged with IFRS and apply to listed and large companies.', ch: '4', go: '#/exam?ch=4'},
    'basis': {t: 'Confused cash basis and accrual basis', fix: 'Cash basis: only when cash moves. Accrual: when earned or incurred, paid or not — the basis the law requires for companies.', ch: '4', go: '#/exam?ch=4'},
    'drcr': {t: 'Wrong side or wrong class of account', fix: 'Name the account’s class first (personal / real / nominal, or asset / liability / capital / revenue / expense), then apply its rule.', ch: '6', go: '#/drcr'},
    'voucher': {t: 'Wrong voucher or source document', fix: 'Cash/bank receipt → credit (receipt) voucher; payment → debit (payment) voucher; no cash → transfer (journal) voucher.', ch: '7', go: '#/exam?ch=7'},
    'journal': {t: 'A classic journal-entry slip', fix: 'Goods given away or taken are credited to Purchases at cost; trade discount is never journalised; credit purchase of an asset is not Purchases.', ch: '8', go: '#/journal'},
    'books': {t: 'Recorded in the wrong book', fix: 'Purchases/Sales Books = credit purchases/sales of goods only; cash goes to the Cash Book; assets on credit to the Journal Proper.', ch: '11', go: '#/daybooks'},
    'tb': {t: 'Believed a tallied trial balance proves the books are right', fix: 'Errors of omission, principle and compensating errors leave the trial balance tallied.', ch: '14', go: '#/tb'},
    'rect': {t: 'Misjudged which errors affect the trial balance', fix: 'One-sided errors (wrong total, wrong side, posted to one account only) affect it and go through Suspense.', ch: '17', go: '#/rectify'},
    'prov-res': {t: 'Confused a provision with a reserve', fix: 'Provision = charge against profit for a known liability/loss; reserve = appropriation of profit to strengthen the business.', ch: '16', go: '#/provisions'},
    'marshal': {t: 'Wrong grouping or order in the Balance Sheet', fix: 'Order of liquidity: most liquid asset (cash) first; order of permanence: fixed assets / capital first — use one order on both sides.', ch: '18', go: '#/statements'},
    'adjust': {t: 'Gave an adjustment only one effect', fix: 'Outside the trial balance → shown twice; inside → once.', ch: '19', go: '#/adjust'},
    'incomplete': {t: 'Treated a statement of affairs like a balance sheet', fix: 'It is prepared from estimates and incomplete records to find capital; a balance sheet comes from ledger balances.', ch: '20', go: '#/exam?ch=20'},
    'brs': {t: 'A BRS concept slip', fix: 'Pass book is the bank’s copy: a debit balance there is an overdraft.', ch: '13', go: '#/brs'},
    'gst': {t: 'A GST concept slip', fix: 'Same State → CGST + SGST; different States → IGST; CGST credit never pays SGST.', ch: '12', go: '#/gst'},
    'other': {t: 'Other slips', fix: 'Read the explanation and retry the question later.', ch: '', go: '#/exam'},
  };

  /* ---------- numeric generators ---------- */
  const mk = (q, p, ans, wrong, steps) => ({q, p, ans, wrong, steps});
  const step100 = (r, lo, hi) => Math.round(between(r, lo, hi)) * 100, step1k = (r, lo, hi) => Math.round(between(r, lo, hi)) * 1000;
  const NUM = {
    equation: {ch: '5', unit: 2, title: 'Capital from the accounting equation', make(r) {
      const cash = step100(r, 50, 300), stock = step1k(r, 10, 60), debt = step1k(r, 5, 40), furn = step1k(r, 10, 50), cred = step1k(r, 5, 30), loan = step1k(r, 10, 40);
      const A = cash + stock + debt + furn, L = cred + loan;
      return mk(`A trader has cash ${R(cash)}, stock ${R(stock)}, debtors ${R(debt)}, furniture ${R(furn)}, creditors ${R(cred)} and a bank loan of ${R(loan)}. Find his capital.`,
        {cash, stock, debt, furn, cred, loan}, A - L, [[A + L, 'eq-add-liab']], [`Assets = ${R(cash)} + ${R(stock)} + ${R(debt)} + ${R(furn)} = ${R(A)}`, `Liabilities = ${R(cred)} + ${R(loan)} = ${R(L)}`, `Capital = Assets − Liabilities = ${R(A - L)}`]);
    }},
    eqProfit: {ch: '5', unit: 2, title: 'Effect of a sale on capital', make(r) {
      const cost = step1k(r, 10, 60), sale = cost + step100(r, 10, 150);
      return mk(`Goods costing ${R(cost)} are sold on credit for ${R(sale)}. By how much does the owner's capital increase?`, {cost, sale}, sale - cost, [[sale, 'eq-sale-whole']],
        [`Assets: stock −${R(cost)}, debtors +${R(sale)} → assets up by ${R(sale - cost)}`, `Liabilities unchanged, so capital rises by the profit: ${R(sale)} − ${R(cost)} = ${R(sale - cost)}`]);
    }},
    depSLM: {ch: '15', unit: 2, title: 'Depreciation in the first year (SLM, part year)', make(r) {
      const cost = step1k(r, 40, 200), inst = step100(r, 10, 80), life = pick(r, [4, 5, 8, 10]), scrap = step100(r, 20, 200), m = 1 + Math.floor(r() * 11);   // bought at the start of month m of the year (April = 0)
      const months = 12 - m, base = cost + inst - scrap, ans = base / life * months / 12;
      return mk(`A machine was bought on 1st ${MON[m]}, ${m >= 9 ? 2026 : 2025} for ${R(cost)}; ${R(inst)} was spent on its installation. Its useful life is ${life} years and scrap value ${R(scrap)}. Depreciation is charged on the Straight Line Method p.a.; accounts close on 31st March. Find the depreciation for the year 2025-26.`,
        {cost, inst, life, scrap, months}, ans, [[(cost - scrap) / life * months / 12, 'dep-install'], [(cost + inst) / life * months / 12, 'dep-scrap'], [base / life, 'dep-fullyear']],
        [`Cost = ${R(cost)} + ${R(inst)} = ${R(cost + inst)}`, `Annual depreciation = (${R(cost + inst)} − ${R(scrap)}) ÷ ${life} = ${R(base / life)}`, `Used for ${months} months: ${R(base / life)} × ${months}/12 = ${R(ans)}`]);
    }},
    depWDV: {ch: '15', unit: 2, title: 'Depreciation in year 2 (WDV)', make(r) {
      const cost = step1k(r, 50, 300), rate = pick(r, [10, 15, 20, 25]), d1 = cost * rate / 100, d2 = (cost - d1) * rate / 100;
      return mk(`Machinery costing ${R(cost)} was bought on 1st April, 2024. Depreciation is charged @${rate}% p.a. on the Written Down Value method. Find the depreciation for the second year (2025-26).`,
        {cost, rate}, d2, [[d1, 'dep-wdv-cost']], [`Year 1: ${R(cost)} × ${rate}% = ${R(d1)}; WDV = ${R(cost - d1)}`, `Year 2: ${R(cost - d1)} × ${rate}% = ${R(d2)}`]);
    }},
    assetSale: {ch: '15', unit: 2, title: 'Profit or loss on sale of an asset (SLM)', make(r) {
      const cost = step1k(r, 50, 200), rate = pick(r, [10, 10, 15, 20]), n = 1 + Math.floor(r() * 3), bv = cost - cost * rate / 100 * n, sale = Math.round(bv * between(r, 0.7, 1.2) / 100) * 100;
      return mk(`A machine bought on 1st April, 2023 for ${R(cost)} was depreciated @${rate}% p.a. on cost (SLM) and sold on 31st March, ${2023 + n} for ${R(sale)}. Find the profit (+) or loss (−) on sale.`,
        {cost, rate, n, sale}, sale - bv, [[sale - cost, 'sale-ignore-dep']], [`Depreciation for ${n} year(s) = ${R(cost)} × ${rate}% × ${n} = ${R(cost - bv)}`, `Book value = ${R(bv)}`, `Sale − book value = ${R(sale)} − ${R(bv)} = ${sale - bv >= 0 ? 'profit ' : 'loss '}${R(Math.abs(sale - bv))}`]);
    }},
    pddCharge: {ch: '19', unit: 3, title: 'Bad debts and provision charged to P&L', make(r) {
      const D = step1k(r, 40, 150), b = step100(r, 5, 40), o = step100(r, 20, 60), f = step1k(r, 1, 4), p = pick(r, [5, 5, 4, 10]), np = (D - f) * p / 100, ans = b + f + np - o;
      return mk(`Trial balance: Debtors ${R(D)}, Bad debts ${R(b)}, Provision for doubtful debts ${R(o)}. Adjustments: further bad debts ${R(f)}; maintain the provision @${p}% on debtors. Find the amount charged to the Profit and Loss Account for bad debts and the provision (write an excess written back as −).`,
        {D, b, o, f, p}, ans, [[b + f + D * p / 100 - o, 'pdd-base'], [b + f + np, 'pdd-old'], [f + np - o, 'pdd-bd']],
        [`New provision = ${p}% × (${R(D)} − ${R(f)}) = ${R(np)}`, `Charge = ${R(b)} + ${R(f)} + ${R(np)} − ${R(o)} = ${R(ans)}`]);
    }},
    provDisc: {ch: '19', unit: 3, title: 'Provision for discount on debtors', make(r) {
      const D = step1k(r, 40, 150), f = step1k(r, 1, 4), p = pick(r, [5, 4, 10]), d = pick(r, [2, 2, 1]), good = (D - f) * (100 - p) / 100, ans = good * d / 100;
      return mk(`Debtors ${R(D)}; further bad debts ${R(f)}; provision for doubtful debts @${p}%; provision for discount on debtors @${d}%. Find the provision for discount.`,
        {D, f, p, d}, ans, [[D * d / 100, 'disc-base'], [(D - f) * d / 100, 'disc-base']], [`Good debtors = (${R(D)} − ${R(f)}) − ${p}% = ${R(good)}`, `Provision for discount = ${d}% × ${R(good)} = ${R(ans)}`]);
    }},
    mgr: {ch: '19', unit: 3, title: "Manager's commission", make(r) {
      const rate = pick(r, [5, 10, 10, 20]), after = r() < 0.6, after1 = Math.round(between(r, 40, 200)) * (100 + rate) * 10, N = after ? after1 : Math.round(between(r, 40, 200)) * 1000;
      const ans = after ? N * rate / (100 + rate) : N * rate / 100, other = after ? N * rate / 100 : N * rate / (100 + rate);
      return mk(`Net profit before charging the manager's commission is ${R(N)}. The manager gets ${rate}% commission on the net profit ${after ? 'after' : 'before'} charging such commission. Find the commission.`,
        {N, rate, after}, ans, [[other, after ? 'mgr-after' : 'mgr-before']], [after ? `${R(N)} × ${rate}/${100 + rate} = ${R(ans)} (check: ${rate}% of ${R(N - ans)} = ${R(ans)})` : `${R(N)} × ${rate}/100 = ${R(ans)}`]);
    }},
    intDrawings: {ch: '19', unit: 3, title: 'Interest on drawings', make(r) {
      const W = step1k(r, 12, 60), rate = pick(r, [6, 8, 10, 12]), ans = W * rate / 100 * 6 / 12;
      return mk(`The proprietor withdrew ${R(W)} evenly during the year. Interest on drawings is to be charged @${rate}% p.a. Find the interest on drawings.`, {W, rate}, ans, [[W * rate / 100, 'int-drw-full']],
        [`Drawings made evenly → average period 6 months`, `${R(W)} × ${rate}% × 6/12 = ${R(ans)}`]);
    }},
    intLoan: {ch: '19', unit: 3, title: 'Outstanding interest on loan', make(r) {
      const L = step1k(r, 2, 10) * 10, rate = pick(r, [10, 12, 9]), m = pick(r, [3, 6, 9]), due = L * rate / 100 * (12 - m) / 12, paid = Math.round(due * pick(r, [0.5, 1 / 3]) / 100) * 100, ans = due - paid;
      return mk(`A ${rate}% loan of ${R(L)} was taken on 1st ${MON[m]}, 2025. Interest paid ${R(paid)} appears in the trial balance of 31st March, 2026. Find the outstanding interest.`,
        {L, rate, months: 12 - m, paid}, ans, [[L * rate / 100 - paid, 'loan-period'], [due, 'loan-paid']], [`Interest due = ${R(L)} × ${rate}% × ${12 - m}/12 = ${R(due)}`, `Outstanding = ${R(due)} − ${R(paid)} = ${R(ans)}`]);
    }},
    brs: {ch: '13', unit: 2, title: 'Pass book balance from the cash book', make(r) {
      const od = r() < 0.4, bal = step100(r, 50, 400) * (od ? -1 : 1), up = step100(r, 20, 150), uc = step100(r, 20, 150), ch = step100(r, 1, 6), int = step100(r, 2, 15);
      const ans = bal + up - uc - ch + int;
      return mk(`On 31st March the cash book of a firm showed ${od ? `an overdraft of ${R(-bal)}` : `a bank balance of ${R(bal)}`}. Cheques issued but not presented ${R(up)}; cheques deposited but not collected ${R(uc)}; bank charges ${R(ch)} and interest credited ${R(int)} appear only in the pass book. Find the balance as per pass book (write an overdraft as −).`,
        {bal, up, uc, ch, int}, ans, [[bal - up + uc - ch + int, 'brs-sign'], ...(od ? [[-bal + up - uc - ch + int, 'brs-od']] : [])],
        [`Start: ${od ? `overdraft ${R(-bal)} in the Minus column` : `${R(bal)} in the Plus column`}`, `Plus: unpresented ${R(up)} + interest ${R(int)}; Minus: uncollected ${R(uc)} + charges ${R(ch)}`, `Result = ${ans < 0 ? `overdraft ${R(-ans)}` : R(ans)}`]);
    }},
    gstInv: {ch: '12', unit: 2, title: 'GST invoice total', make(r) {
      const list = step1k(r, 20, 200), td = pick(r, [5, 10, 20]), rate = pick(r, [5, 18, 18]), intra = r() < 0.6, net = list * (100 - td) / 100, ans = net * (100 + rate) / 100;
      return mk(`Goods with a list price of ${R(list)} are sold at ${td}% trade discount to a buyer in ${intra ? 'the same State' : 'another State'}; GST ${rate}%. Find the total amount of the invoice.`,
        {list, td, rate, intra}, ans, [[net + list * rate / 100, 'gst-td'], ...(intra ? [[net * (100 + rate / 2) / 100, 'gst-half']] : [])],
        [`Taxable value = ${R(list)} − ${td}% = ${R(net)}`, `${intra ? `CGST ${rate / 2}% + SGST ${rate / 2}%` : `IGST ${rate}%`} = ${R(net * rate / 100)}`, `Invoice total = ${R(ans)}`]);
    }},
    opProfit: {ch: '18', unit: 3, title: 'Operating profit', make(r) {
      const gp = step1k(r, 60, 200), sal = step1k(r, 10, 40), rent = step1k(r, 5, 20), dep = step1k(r, 2, 10), intLoan = step100(r, 10, 60), fire = step100(r, 10, 80), intRec = step100(r, 5, 40);
      const op = gp - sal - rent - dep, np = op - intLoan - fire + intRec;
      return mk(`Gross profit ${R(gp)}; salaries ${R(sal)}; rent ${R(rent)}; depreciation ${R(dep)}; interest on loan ${R(intLoan)}; loss by fire ${R(fire)}; interest received on investments ${R(intRec)}. Find the operating profit.`,
        {gp, sal, rent, dep, intLoan, fire, intRec}, op, [[np, 'op-np']], [`Operating expenses = salaries + rent + depreciation = ${R(sal + rent + dep)}`, `Operating profit = ${R(gp)} − ${R(sal + rent + dep)} = ${R(op)} (interest, fire loss and investment income are non-operating)`]);
    }},
    soa: {ch: '20', unit: 3, title: 'Profit by the statement of affairs method', make(r) {
      const Co = step1k(r, 80, 300), W = step1k(r, 12, 48), A = step1k(r, 10, 50), P = step1k(r, 10, 80), Cc = Co + P + A - W;
      return mk(`Capital on 1st April, 2025 was ${R(Co)} and on 31st March, 2026 ${R(Cc)} (both from statements of affairs). During the year the proprietor withdrew ${R(W)} and brought in further capital of ${R(A)}. Find the profit for the year.`,
        {Co, Cc, W, A}, P, [[Cc - Co, 'soa-drawings'], [Cc - Co + W + A, 'soa-addcap'], [Cc - Co - A, 'soa-drawings']],
        [`Closing capital ${R(Cc)} + drawings ${R(W)} = ${R(Cc + W)}`, `− additional capital ${R(A)} = ${R(Cc + W - A)}`, `− opening capital ${R(Co)} = profit ${R(P)}`]);
    }},
    rectProfit: {ch: '17', unit: 2, title: 'Corrected net profit after rectifying errors', make(r) {
      const np = step1k(r, 40, 150), a = step100(r, 20, 150), b = step100(r, 5, 40), c = step100(r, 5, 50), ans = np + a - b - c;
      return mk(`Net profit before finding these errors was ${R(np)}: (i) furniture bought for ${R(a)} was debited to Purchases A/c; (ii) repairs of ${R(b)} to the machine were debited to Machinery A/c; (iii) the Sales Book was overcast by ${R(c)}. Find the corrected net profit.`,
        {np, a, b, c}, ans, [[np - a + b + c, 'rect-sign'], [np - a - b - c, 'rect-sign']], [`(i) Purchases overstated → profit understated: + ${R(a)}`, `(ii) Expense capitalised → profit overstated: − ${R(b)}`, `(iii) Sales overstated → profit overstated: − ${R(c)}`, `Corrected NP = ${R(ans)}`]);
    }},
    adjExp: {ch: '19', unit: 3, title: 'An expense after adjustment', make(r) {
      const E = step100(r, 60, 400), out = r() < 0.5, x = step100(r, 5, 30), ans = out ? E + x : E - x;
      return mk(`Insurance in the trial balance is ${R(E)}. Adjustment: insurance ${out ? 'outstanding' : 'prepaid'} ${R(x)}. Find the amount debited to the Profit and Loss Account for insurance.`,
        {E, out, x}, ans, [[out ? E - x : E + x, 'adj-sign']], [`${out ? 'Outstanding → add' : 'Prepaid → deduct'}: ${R(E)} ${out ? '+' : '−'} ${R(x)} = ${R(ans)}`]);
    }},
    stock: {ch: '18', unit: 3, title: 'Closing stock: lower of cost and NRV', make(r) {
      const items = ['A', 'B', 'C'].map(n => { const cost = step1k(r, 5, 30), nrv = cost + step100(r, -60, 60); return {n, cost, nrv: Math.max(1000, nrv)}; });
      if (items.every(i => i.nrv >= i.cost)) items[1].nrv = items[1].cost - 500;
      if (items.every(i => i.nrv <= i.cost)) items[0].nrv = items[0].cost + 800;
      const ans = items.reduce((t, i) => t + Math.min(i.cost, i.nrv), 0), tc = items.reduce((t, i) => t + i.cost, 0), tn = items.reduce((t, i) => t + i.nrv, 0);
      return mk(`Closing stock: ${items.map(i => `item ${i.n} cost ${R(i.cost)}, net realisable value ${R(i.nrv)}`).join('; ')}. Find the value of closing stock.`,
        {items}, ans, [[Math.min(tc, tn), 'stock-total'], [tc, 'stock-cost']], [`Item by item, the lower: ${items.map(i => R(Math.min(i.cost, i.nrv))).join(' + ')} = ${R(ans)}`]);
    }},
    cashDisc: {ch: '8', unit: 2, title: 'Cash received after trade and cash discount', make(r) {
      const L = step1k(r, 10, 80), t = pick(r, [10, 20]), c = pick(r, [2, 5]), net = L * (100 - t) / 100, ans = net * (100 - c) / 100;
      return mk(`Goods of list price ${R(L)} were sold to Ravi at ${t}% trade discount and ${c}% cash discount if paid within a week. Ravi paid within the week. How much cash did he pay?`,
        {L, t, c}, ans, [[L * (100 - t - c) / 100, 'cd-on-list'], [L * (100 - c) / 100, 'td-ignored']], [`After trade discount: ${R(L)} − ${t}% = ${R(net)}`, `Cash discount ${c}% of ${R(net)} = ${R(net - ans)}`, `Cash paid = ${R(ans)}`]);
    }},
    petty: {ch: '10', unit: 2, title: 'Petty cash: reimbursement under the imprest system', make(r) {
      const I = pick(r, [2000, 3000, 5000]), ex = [['postage', 50, 300], ['stationery', 100, 600], ['cartage', 50, 400], ['refreshments', 50, 300]].map(([n, lo, hi]) => [n, Math.round(between(r, lo, hi) / 10) * 10]), s = ex.reduce((t, x) => t + x[1], 0);
      return mk(`The petty cashier works on an imprest of ${R(I)}. This month he spent ${ex.map(([n, v]) => `${n} ${R(v)}`).join(', ')}. How much will the head cashier give him to restore the imprest?`,
        {I, ex}, s, [[I, 'petty-imprest']], [`Spent = ${R(s)}; balance in hand = ${R(I - s)}`, `Reimburse exactly what was spent: ${R(s)}`]);
    }},
    grossProfit: {ch: '18', unit: 3, title: 'Gross profit', make(r) {
      const os = step1k(r, 10, 40), pur = step1k(r, 80, 200), pr = step100(r, 20, 60), wages = step100(r, 30, 120), ci = step100(r, 10, 40), co = step100(r, 10, 40), sales = Math.round((os + pur) * between(r, 1.2, 1.5) / 1000) * 1000, sr = step100(r, 20, 60), cs = step1k(r, 10, 40);
      const gp = (sales - sr) + cs - (os + pur - pr + wages + ci);
      return mk(`Opening stock ${R(os)}; purchases ${R(pur)}; purchases return ${R(pr)}; wages ${R(wages)}; carriage inwards ${R(ci)}; carriage outwards ${R(co)}; sales ${R(sales)}; sales return ${R(sr)}; closing stock ${R(cs)}. Find the gross profit.`,
        {os, pur, pr, wages, ci, co, sales, sr, cs}, gp, [[gp - co, 'gp-carriage-out'], [sales + cs - (os + pur + wages + ci), 'gp-returns']],
        [`Net sales = ${R(sales)} − ${R(sr)} = ${R(sales - sr)}`, `Cost side: ${R(os)} + (${R(pur)} − ${R(pr)}) + ${R(wages)} + ${R(ci)} = ${R(os + pur - pr + wages + ci)}`, `GP = ${R(sales - sr)} + closing stock ${R(cs)} − ${R(os + pur - pr + wages + ci)} = ${R(gp)} (carriage outwards goes to P&L)`]);
    }},
  };

  /** one numeric question, reproducible; whole rupees; no wrong value equal to the answer */
  function num(key, seed) {
    const g = NUM[key];
    if (!g) throw new AU.AUError(`Unknown numeric question: ${key}`);
    for (let t = 0; t < 60; t++) {
      const r = G().rng(hash(`exam|${key}|${seed}|${t}`)), x = g.make(r);
      const vals = [x.ans, ...x.wrong.map(w => w[0])];
      if (vals.some(v => !Number.isFinite(v) || Math.abs(v * 100 - Math.round(v * 100)) > 1e-6)) continue;
      if (Math.abs(x.ans % 1) > 1e-9) continue;   // the answer itself in whole rupees
      if (x.wrong.some(w => Math.abs(w[0] - x.ans) < 0.005)) continue;
      if (x.wrong.some((w, i) => x.wrong.some((z, j) => j !== i && Math.abs(z[0] - w[0]) < 0.005 && z[1] !== w[1]))) continue;   // two slips, one figure: ambiguous
      return Object.assign(x, {key, seed, ch: g.ch, unit: g.unit, title: g.title, wrong: x.wrong.filter((w, i, a) => a.findIndex(z => Math.abs(z[0] - w[0]) < 0.005) === i)});
    }
    throw new AU.AUError(`No clean question for ${key}`);
  }
  /** what a typed answer (rupees) says: right, a known mistake, or just wrong */
  function diagnose(item, typed) {
    if (typed == null || !Number.isFinite(typed)) return {ok: false, blank: true};
    if (Math.abs(typed - item.ans) < 0.005) return {ok: true};
    const w = item.wrong.find(x => Math.abs(x[0] - typed) < 0.005);
    if (w) return {ok: false, mistake: w[1]};
    if (Math.abs(Math.abs(typed) - Math.abs(item.ans)) < 0.005) return {ok: false, sign: true};
    return {ok: false};
  }

  AU.exam = Object.assign(AU.exam || {}, {MISTAKES, NUM, num, diagnose});
});
