/* Accounting Universe engine — book-keeping errors, for the Trial Balance Laboratory. No DOM.
   The real books are always correct. AU.errors.apply(books, err) copies the journal, makes one controlled mistake
   (in the journal, in the posting, or in copying a balance to the trial balance), re-posts the ledger and rebuilds the
   trial balance — so the learner can see which errors upset the trial balance and which ones it cannot catch.
   err: {type, txn: transaction number (1-based), acc, to, amt, parts: [err, err] for compensating errors}. */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const AC = () => AU.accounts, M = () => AU.money;

  /* what each kind of error is, and whether the trial balance can show it */
  const TYPES = {
    none: {label: 'No error — the books are right', where: 'none', agrees: true,
      lesson: 'The trial balance agrees and the books are right. Agreement is a good sign — but, as the other cases show, not a proof.'},
    wrongSide: {label: 'Posted to the wrong side of the right account', where: 'posting', agrees: false,
      lesson: 'One side of the entry was posted on the wrong side. That side is now short by the amount and the other side is over by the same amount, so the difference is twice the amount. Tip: halve the difference and look for an item of that size.'},
    wrongAmt: {label: 'Wrong amount posted in the ledger', where: 'posting', agrees: false,
      lesson: 'The journal is right but the ledger received a different figure. The difference equals the error. If it divides exactly by 9, suspect a transposed or slid figure (3,000 written as 300 or 36,000 as 63,000).'},
    omitPost: {label: 'Partial omission — one posting missed', where: 'posting', agrees: false,
      lesson: 'The entry was journalised but one of its lines was never posted. Only one side reached the ledger, so the trial balance is out by exactly that amount.'},
    omitAll: {label: 'Complete omission — the transaction was never recorded', where: 'journal', agrees: true,
      lesson: 'Nothing was recorded, so both sides are missing equally and the trial balance still agrees. Only a check against the source documents finds it.'},
    wrongAcc: {label: 'Posted to the wrong account (error of commission)', where: 'posting', agrees: true,
      lesson: 'The right amount went to the right side — but of the wrong account of the same kind. Totals do not change, so the trial balance agrees. Statements of account from the parties reveal it.'},
    principle: {label: 'Error of principle — capital and revenue mixed up', where: 'journal', agrees: true,
      lesson: 'An asset was treated as an expense (or the other way round). Debits still equal credits, so the trial balance agrees — but profit and the balance sheet are both wrong.'},
    reverse: {label: 'Entry reversed — debit and credit swapped', where: 'journal', agrees: true,
      lesson: 'The accounts are right but the sides are swapped. Each account is wrong by twice the amount, in opposite directions, so the trial balance still agrees.'},
    compensating: {label: 'Compensating errors — two mistakes cancel', where: 'posting', agrees: true,
      lesson: 'One mistake adds to the debit total and another adds the same to the credit total. They cancel out, so the trial balance agrees and hides both.'},
    journalAmt: {label: 'Wrong amount in the book of original entry', where: 'journal', agrees: true,
      lesson: 'The wrong figure was written in the journal itself, so both accounts received the same wrong amount. Debits still equal credits and the trial balance agrees; only the source document shows the mistake.'},
    tbAmt: {label: 'Wrong balance copied into the trial balance', where: 'tb', agrees: false,
      lesson: 'The ledger is right; the figure was copied wrongly into the trial balance. Compare each trial balance figure with its ledger balance. A difference that divides by 9 points to transposed digits.'},
  };

  /** posting rule identical to books.js: "To/By" the other account; one-to-many entries post one line per opposite account */
  function post(journal) {
    const ledger = {};
    const L = id => ledger[id] || (ledger[id] = {acc: id, name: AC().get(id).name, label: AC().label(id), postings: [], dr: 0, cr: 0, bal: 0});
    journal.forEach(je => je.lines.forEach((l, li) => {
      const opp = je.lines.filter(x => x.side !== l.side), same = je.lines.filter(x => x.side === l.side);
      const parts = opp.length === 1 ? [[opp[0].acc, l.amt]] : same.length === 1 ? opp.map(x => [x.acc, x.amt]) : [['sundries', l.amt]];
      parts.forEach(([c, amt]) => L(l.acc).postings.push({date: je.date, side: l.side, amt, contra: c,
        particulars: (l.side === 'dr' ? 'To ' : 'By ') + (c === 'sundries' ? 'Sundries' : AC().label(c)), jeId: je.id, txnId: je.txnId, index: je.index, line: li}));
    }));
    return ledger;
  }
  function totals(ledger) { Object.values(ledger).forEach(a => { a.dr = M().sum(a.postings.filter(p => p.side === 'dr').map(p => p.amt)); a.cr = M().sum(a.postings.filter(p => p.side === 'cr').map(p => p.amt)); a.bal = a.dr - a.cr; }); }
  const findPosting = (ledger, txnId, acc) => { const a = ledger[acc]; const p = a && a.postings.find(x => x.txnId === txnId); if (!p) throw new AU.AUError(`No posting of ${acc} in that transaction.`); return p; };

  function apply(books, err) {
    const e = err || {type: 'none'};
    const journal = books.journal.map(j => Object.assign({}, j, {lines: j.lines.map(l => Object.assign({}, l))}));
    const T = n => books.txns[n - 1].id, je = n => journal.find(j => j.txnId === T(n));
    const touched = new Set(), txnsWrong = new Set();
    const one = x => {
      if (x.type === 'none' || x.type === 'tbAmt') return;
      txnsWrong.add(x.txn);
      if (x.type === 'omitAll') { const j = je(x.txn); j.lines.forEach(l => touched.add(l.acc)); journal.splice(journal.indexOf(j), 1); }
      else if (x.type === 'reverse') je(x.txn).lines.forEach(l => { l.side = l.side === 'dr' ? 'cr' : 'dr'; touched.add(l.acc); });
      else if (x.type === 'principle') { const l = je(x.txn).lines.find(y => y.acc === x.acc); touched.add(l.acc); touched.add(x.to); l.acc = x.to; }
      else if (x.type === 'journalAmt') je(x.txn).lines.forEach(l => { l.amt = x.amt; touched.add(l.acc); });
    };
    const flat = x => (x.type === 'compensating' || x.type === 'multi' ? x.parts.flatMap(flat) : [x]);
    const parts = flat(e);
    parts.forEach(one);
    const ledger = post(journal);
    for (const x of parts) {
      if (!['wrongSide', 'wrongAmt', 'omitPost', 'wrongAcc'].includes(x.type)) continue;
      txnsWrong.add(x.txn);
      const p = findPosting(ledger, T(x.txn), x.acc); touched.add(x.acc);
      if (x.type === 'wrongSide') { p.side = p.side === 'dr' ? 'cr' : 'dr'; p.particulars = (p.side === 'dr' ? 'To ' : 'By ') + p.particulars.slice(3); p.wrong = true; }
      else if (x.type === 'wrongAmt') { p.amt = x.amt; p.wrong = true; }
      else if (x.type === 'omitPost') ledger[x.acc].postings.splice(ledger[x.acc].postings.indexOf(p), 1);
      else if (x.type === 'wrongAcc') {
        ledger[x.acc].postings.splice(ledger[x.acc].postings.indexOf(p), 1); touched.add(x.to);
        const to = ledger[x.to] || (ledger[x.to] = {acc: x.to, name: AC().get(x.to).name, label: AC().label(x.to), postings: []});
        to.postings.push(Object.assign({}, p, {wrong: true})); to.postings.sort((a, b) => a.index - b.index);
      }
    }
    totals(ledger);
    const accounts = Object.values(ledger).sort((a, b) => (AC().get(a.acc).order - AC().get(b.acc).order) || a.name.localeCompare(b.name));
    const rows = accounts.filter(a => a.bal !== 0).map(a => ({acc: a.acc, name: a.label, dr: a.bal > 0 ? a.bal : 0, cr: a.bal < 0 ? -a.bal : 0}));
    if (e.type === 'tbAmt') { const r = rows.find(x => x.acc === e.acc); if (r.dr) r.dr = e.amt; else r.cr = e.amt; r.wrong = true; touched.add(e.acc); }
    const totalDr = M().sum(rows.map(r => r.dr)), totalCr = M().sum(rows.map(r => r.cr));
    return {type: e.type, info: TYPES[e.type], journal, ledger: Object.fromEntries(accounts.map(a => [a.acc, a])), accounts,
      tb: {rows, totalDr, totalCr, difference: totalDr - totalCr, agrees: totalDr === totalCr},
      touched: [...touched], txnsWrong: [...txnsWrong].sort((a, b) => a - b)};
  }

  AU.errors = {TYPES, apply, post};
});
