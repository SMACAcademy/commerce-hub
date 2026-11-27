/* Accounting Universe engine — special purpose (subsidiary) books, Class 11 Chapters 10–11. No DOM. Money in integer paise.
   AU.sub.make({opening: {cash, bank}, rows})  writes rows into the books and balances them. A row has any of:
       cb:  [[side 'dr'|'cr', col 'cash'|'bank', particulars, amt, contra?], …]   — Cash Book (double column; contra marked C)
       day: {book 'P'|'S'|'PR'|'SR', party, ref, amt | items [[desc, qty, rate]] + td %}  — Purchases / Sales / Return books
       jp:  {lines [[acc, side, amt]], narration}                                  — Journal Proper
     → {cb: {dr, cr, tot, close, single}, day: {P, S, PR, SR}, jp, posting, parties}
   AU.sub.fromBusiness(biz) the books of a running business (each transaction routed as the notes say; a discount on
     settlement goes to the Journal Proper because the three-column cash book is out of the syllabus).
   AU.sub.bookOf(txn)       which book, and why — for the "Which book?" trainer.
   AU.sub.petty(spec)       analytical petty cash book on the imprest system. */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const M = () => AU.money;
  const BOOKS = {CB: 'Cash Book', P: 'Purchases Book', S: 'Sales Book', PR: 'Purchases Return Book', SR: 'Sales Return Book', JP: 'Journal Proper', PC: 'Petty Cash Book'};
  const DAY = {P: {title: 'Purchases Book', party: 'Name of Supplier (A/c to be credited)', ref: 'Invoice No.', total: 'Purchases A/c', side: 'dr', partySide: 'cr', doc: 'invoice received'},
    S: {title: 'Sales Book', party: 'Name of Customer (A/c to be debited)', ref: 'Invoice No.', total: 'Sales A/c', side: 'cr', partySide: 'dr', doc: 'copy of the invoice issued'},
    PR: {title: 'Purchases Return Book', party: 'Name of Supplier (A/c to be debited)', ref: 'Debit Note No.', total: 'Purchases Return A/c', side: 'cr', partySide: 'dr', doc: 'debit note sent'},
    SR: {title: 'Sales Return Book', party: 'Name of Customer (A/c to be credited)', ref: 'Credit Note No.', total: 'Sales Return A/c', side: 'dr', partySide: 'cr', doc: 'credit note sent'}};

  /** a day-book row's amount: Σ qty × rate, less trade discount (never recorded in an account) */
  function dayAmount(d) {
    if (!d.items) return {gross: d.amt, tdAmt: 0, amt: d.amt};
    const gross = d.items.reduce((t, [, q, r]) => t + q * r, 0), tdAmt = d.td ? M().mulDiv(gross, Math.round(d.td * 100), 10000) : 0;
    return {gross, tdAmt, amt: gross - tdAmt};   // d.td stays the rate (%)
  }

  function make(spec) {
    const S = Object.assign({opening: {}, rows: []}, spec), open = {cash: S.opening.cash || 0, bank: S.opening.bank || 0};
    const dr = [], cr = [], day = {P: [], S: [], PR: [], SR: []}, jp = [];
    // balance lines carry both columns on one line: {cash, bank}
    if (open.cash > 0 || open.bank > 0) dr.push({date: S.start, particulars: 'Balance b/d', cash: Math.max(open.cash, 0), bank: Math.max(open.bank, 0), k: 'bd'});
    if (open.bank < 0) cr.push({date: S.start, particulars: 'Balance b/d (overdraft)', cash: 0, bank: -open.bank, k: 'bd'});
    if (open.cash < 0) throw new AU.AUError('Cash in hand cannot be negative.');
    S.rows.forEach((r, i) => {
      (r.cb || []).forEach(([side, col, particulars, amt, contra]) => (side === 'dr' ? dr : cr).push({date: r.date, particulars, col, amt, contra: !!contra, row: i}));
      if (r.day) { const a = dayAmount(r.day); day[r.day.book].push(Object.assign({date: r.date, row: i}, r.day, a)); }
      if (r.jp) jp.push({date: r.date, lines: r.jp.lines.map(([acc, side, amt]) => ({acc, side, amt})), narration: r.jp.narration, row: i});
    });
    const sum = (a, col) => a.reduce((t, x) => t + (x.k ? x[col] : x.col === col ? x.amt : 0), 0);
    const close = {cash: sum(dr, 'cash') - sum(cr, 'cash'), bank: sum(dr, 'bank') - sum(cr, 'bank')};
    if (close.cash < 0) throw new AU.AUError('The cash column would show a credit balance — cash paid cannot be more than cash in hand.');
    const last = S.end || [...S.rows.map(r => r.date)].sort().pop() || S.start, [ly, lm] = last.split('-').map(Number);
    const end = `${ly}-${String(lm).padStart(2, '0')}-${String(new Date(Date.UTC(ly, lm, 0)).getUTCDate()).padStart(2, '0')}`;   // balanced at the end of the month
    if (close.cash > 0 || close.bank > 0) cr.push({date: end, particulars: 'Balance c/d', cash: Math.max(close.cash, 0), bank: Math.max(close.bank, 0), k: 'cd'});
    if (close.bank < 0) dr.push({date: end, particulars: 'Balance c/d (overdraft)', cash: 0, bank: -close.bank, k: 'cd'});
    const tot = {cash: Math.max(sum(dr, 'cash'), sum(cr, 'cash')), bank: Math.max(sum(dr, 'bank'), sum(cr, 'bank'))};
    const single = S.single || (!open.bank && !dr.concat(cr).some(x => x.col === 'bank'));
    const days = Object.fromEntries(Object.entries(day).map(([k, rows]) => [k, {rows, total: rows.reduce((t, x) => t + x.amt, 0)}]));
    // posting: individual party accounts from the day books, periodic totals to the goods accounts
    const parties = {};
    Object.entries(days).forEach(([k, b]) => b.rows.forEach(x => { const s = DAY[k].partySide === 'dr' ? 1 : -1; parties[x.party] = (parties[x.party] || 0) + s * x.amt; }));
    const posting = Object.entries(days).filter(([, b]) => b.rows.length).map(([k, b]) => ({book: k, title: DAY[k].title, account: DAY[k].total, side: DAY[k].side, total: b.total,
      parties: Object.entries(b.rows.reduce((m, x) => (m[x.party] = (m[x.party] || 0) + x.amt, m), {})).map(([party, amt]) => ({party, amt, side: DAY[k].partySide}))}));
    return {spec: S, cb: {dr, cr, tot, close, single, open}, day: days, jp, posting, parties};
  }

  /* ---------- a running business → its books ---------- */
  const isCash = acc => acc === 'cash' || acc === 'bank';
  const L = acc => AU.accounts.label(acc);
  /** which book a transaction belongs to, with the reason (the notes' "golden filters") */
  function bookOf(t) {
    const p = t.params || {};
    switch (t.action) {
      case 'buyGoods': return p.mode === 'credit' ? {book: 'P', why: 'A credit purchase of goods the firm deals in → Purchases Book (source: the invoice received).'} : {book: 'CB', why: 'A cash (or cheque) purchase is a cash transaction → Cash Book, even though it is goods.'};
      case 'sellGoods': return p.mode === 'credit' ? {book: 'S', why: 'A credit sale of goods → Sales Book (source: a copy of the invoice issued).'} : {book: 'CB', why: `Goods sold for ${p.mode === 'bank' ? 'a cheque / UPI (bank column)' : 'cash'} → Cash Book.`};
      case 'purchaseReturn': return {book: 'PR', why: 'Goods bought on credit returned to the supplier → Purchases Return Book (a debit note is sent).'};
      case 'salesReturn': return {book: 'SR', why: 'Goods sold on credit returned by the customer → Sales Return Book (a credit note is sent).'};
      case 'buyAsset': return p.mode === 'credit' ? {book: 'JP', why: 'A credit purchase of an asset is not goods for resale → Journal Proper (the Purchases Book takes only goods).'} : {book: 'CB', why: 'An asset bought for cash or by cheque → Cash Book.'};
      case 'drawGoods': return {book: 'JP', why: 'Goods taken by the owner: no cash moves and it is not a sale → Journal Proper.'};
      case 'deposit': case 'withdraw': return {book: 'CB', why: 'Cash and bank both move → Cash Book, on both sides, marked C (contra entry).'};
      case 'receiveFromDebtor': return {book: 'CB', why: `Money received from a customer → Cash Book${p.discount ? '; the discount allowed goes to the Journal Proper (the three-column cash book is not in the syllabus)' : ''}.`};
      case 'payCreditor': return {book: 'CB', why: `Money paid to a supplier → Cash Book${p.discount ? '; the discount received goes to the Journal Proper' : ''}.`};
      case 'chargeDepreciation': return {book: 'JP', why: 'Depreciation is an adjustment — no cash moves → Journal Proper.'};
      case 'writeOffBadDebt': return {book: 'JP', why: 'A bad debt written off: no cash moves → Journal Proper.'};
      case 'closingStock': return {book: null, why: 'Counting the stock is a valuation, not an entry in any book.'};
      default: return {book: 'CB', why: `${p.mode === 'bank' ? 'Bank' : 'Cash'} moves → Cash Book${p.mode === 'bank' ? ' (bank column)' : ''}.`};
    }
  }
  function fromBusiness(biz, opts) {
    const k = biz.books(), o = opts || {}, rows = [];
    k.txns.forEach(t => {
      const je = k.journal.find(j => j.txnId === t.id), b = bookOf(t), r = {date: t.date, txnId: t.id, action: t.action, book: b.book, why: b.why, text: AU.gen ? AU.gen.say(t) : t.action};
      if (!je) { rows.push(r); return; }
      const p = t.params || {};
      if (['P', 'S', 'PR', 'SR'].includes(b.book)) r.day = {book: b.book, party: AU.accounts.get(AU.accounts.party(p.party)).name, amt: je.lines[0].amt};
      else if (je.lines.some(l => isCash(l.acc))) {
        const cashL = je.lines.filter(l => isCash(l.acc)), others = je.lines.filter(l => !isCash(l.acc));
        r.cb = [];
        if (!others.length) cashL.forEach(l => r.cb.push([l.side, l.acc, (l.side === 'dr' ? 'To ' : 'By ') + L(cashL.find(x => x !== l).acc), l.amt, true]));
        else cashL.forEach(l => {
          const opp = others.filter(o2 => o2.side !== l.side), same = others.filter(o2 => o2.side === l.side);
          if (!same.length) opp.forEach(o2 => r.cb.push([l.side, l.acc, (l.side === 'dr' ? 'To ' : 'By ') + L(o2.acc), o2.amt]));
          else {   // settlement with a discount: the cash part in the Cash Book, the discount through the Journal Proper
            r.cb.push([l.side, l.acc, (l.side === 'dr' ? 'To ' : 'By ') + opp.map(o2 => L(o2.acc)).join(', '), l.amt]);
            const d = same.reduce((s, x) => s + x.amt, 0);
            r.jp = {lines: [...same.map(x => [L(x.acc), x.side, x.amt]), ...opp.map(x => [L(x.acc), x.side, d])], narration: same[0].acc === 'discountAllowed' ? `discount allowed to ${L(opp[0].acc)}` : `discount received from ${L(opp[0].acc)}`};
          }
        });
      } else r.jp = {lines: je.lines.map(l => [L(l.acc), l.side, l.amt]), narration: je.narration.charAt(0).toLowerCase() + je.narration.slice(1)};
      rows.push(r);
    });
    const res = make({start: o.start || (k.txns[0] ? k.txns[0].date : '2026-04-01'), opening: {cash: 0, bank: 0}, rows});
    res.rows = rows;
    return res;
  }

  /* ---------- petty cash book (imprest) ---------- */
  function petty(spec) {
    const cols = spec.cols, tot = Object.fromEntries(cols.map(c => [c, 0]));
    spec.rows.forEach(r => { if (!(r.col in tot)) throw new AU.AUError(`Unknown column: ${r.col}`); tot[r.col] += r.amt; });
    const spent = Object.values(tot).reduce((s, v) => s + v, 0);
    if (spent > spec.imprest) throw new AU.AUError('The petty cashier cannot spend more than the imprest.');
    return {spec, tot, spent, balance: spec.imprest - spent, reimburse: spent};   // reimbursement = amount spent → back to the imprest
  }

  /** a pack problem (rupees) → its books (paise) */
  function solveCase(c) {
    const rs = v => M().rs(v);
    if (c.kind === 'biz') { const d = AU.gen.make(c.spec); return Object.assign({kind: 'biz', name: d.theme.name, business: d.business}, fromBusiness(d.business)); }
    if (c.kind === 'petty') return Object.assign({kind: 'petty'}, petty({imprest: rs(c.imprest), cols: c.cols, rows: c.rows.map(([date, text, col, amt]) => ({date, text, col: c.cols[col], amt: rs(amt)}))}));
    const rows = c.rows.map(r => Object.assign({}, r, {
      cb: r.cb && r.cb.map(([s, col, p, a, k]) => [s, col, p, rs(a), k]),
      day: r.day && Object.assign({}, r.day, r.day.items ? {items: r.day.items.map(([d, q, rt]) => [d, q, rs(rt)])} : {amt: rs(r.day.amt)}),
      jp: r.jp && {lines: r.jp.lines.map(([a, s, v]) => [a, s, rs(v)]), narration: r.jp.narration}}));
    return Object.assign({kind: c.kind}, make({start: c.start, single: c.single, opening: {cash: rs((c.opening || {}).cash || 0), bank: rs((c.opening || {}).bank || 0)}, rows}));
  }

  AU.sub = {BOOKS, DAY, make, fromBusiness, bookOf, petty, dayAmount, solveCase};
});
