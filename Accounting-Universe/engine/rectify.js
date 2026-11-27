/* Accounting Universe engine — rectification of errors (Class 11, Chapter 17). No DOM.
   The 3-step method of the notes, done exactly: (1) what should have been recorded, (2) what was actually recorded/posted,
   (3) rectify = should − done, account by account. If the rectifying effect does not balance, the error was one-sided:
   before the trial balance it is corrected by a note in the account; after it, the missing side is the Suspense A/c.
   Errors are those of AU.errors (one or several at once); effects are signed paise per account (debit +, credit −). */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const AC = () => AU.accounts, F = p => AU.money.format(p);
  const SUSPENSE = 'suspense';
  /** the journal entry of transaction number n (1-based; a stock count has no entry) */
  const jeOf = (base, n) => base.journal.find(j => j.txnId === base.txns[n - 1].id);

  /* NCERT classification (notes 17.2) and whether the error disturbs the trial balance (one-sided) */
  const KINDS = {omission: 'Error of omission', commission: 'Error of commission', principle: 'Error of principle', compensating: 'Compensating errors'};
  const CLASS = {
    omitAll: {kind: 'omission', sub: 'complete omission', sided: 'two'}, omitPost: {kind: 'omission', sub: 'partial omission (posting missed)', sided: 'one'},
    wrongSide: {kind: 'commission', sub: 'posted to the wrong side', sided: 'one'}, wrongAmt: {kind: 'commission', sub: 'wrong amount posted', sided: 'one'},
    journalAmt: {kind: 'commission', sub: 'wrong amount in the book of original entry', sided: 'two'}, wrongAcc: {kind: 'commission', sub: 'posted to the wrong account (correct side)', sided: 'two'},
    reverse: {kind: 'commission', sub: 'entry recorded with the sides reversed', sided: 'two'}, principle: {kind: 'principle', sub: 'capital and revenue mixed up', sided: 'two'},
    compensating: {kind: 'compensating', sub: 'two errors that cancel', sided: 'two'},
  };
  const add = (m, acc, v) => { if (v) m.set(acc, (m.get(acc) || 0) + v); };
  const signed = l => (l.side === 'dr' ? l.amt : -l.amt);
  /** effect of an entry's lines on each account */
  const effect = lines => { const m = new Map(); lines.forEach(l => add(m, l.acc, signed(l))); return m; };

  /** should / done / fix for one error (a compensating error is its two parts together) */
  function effects(base, err) {
    const parts = err.type === 'compensating' ? err.parts : [err];
    const should = new Map(), done = new Map();
    const seen = new Set();
    parts.forEach(x => {
      const j = jeOf(base, x.txn);
      if (!seen.has(x.txn)) { seen.add(x.txn); j.lines.forEach(l => add(should, l.acc, signed(l))); }
      const d = j.lines.map(l => Object.assign({}, l));
      if (x.type === 'omitAll') d.length = 0;
      else if (x.type === 'reverse') d.forEach(l => { l.side = l.side === 'dr' ? 'cr' : 'dr'; });
      else if (x.type === 'journalAmt') d.forEach(l => { l.amt = x.amt; });
      else if (x.type === 'omitPost') d.splice(d.findIndex(l => l.acc === x.acc), 1);
      else if (x.type === 'wrongSide') { const l = d.find(y => y.acc === x.acc); l.side = l.side === 'dr' ? 'cr' : 'dr'; }
      else if (x.type === 'wrongAmt') { const l = d.find(y => y.acc === x.acc); l.amt = x.amt; }
      else if (x.type === 'principle' || x.type === 'wrongAcc') { const l = d.find(y => y.acc === x.acc); l.acc = x.to; }
      d.forEach(l => add(done, l.acc, signed(l)));
    });
    // two parts on the same transaction would double-count "should": keep one copy per transaction (handled by seen)
    const fix = new Map(); new Set([...should.keys(), ...done.keys()]).forEach(a => add(fix, a, (should.get(a) || 0) - (done.get(a) || 0)));
    return {should, done, fix, net: [...fix.values()].reduce((s, v) => s + v, 0)};
  }

  const isPL = acc => acc !== SUSPENSE && ['trading', 'pl'].includes(AC().get(acc).group);
  /** effect on net profit of passing these lines (debiting an expense or revenue account lowers profit) */
  const profitEffect = m => [...m.entries()].reduce((s, [a, v]) => s + (isPL(a) ? -v : 0), 0);

  /** the rectification for one error at a stage (1 = before the trial balance, 2 = after it, with Suspense) */
  function solution(base, err, stage) {
    const c = CLASS[err.type], e = effects(base, err), lines = [...e.fix.entries()].filter(([, v]) => v).map(([acc, v]) => ({acc, side: v > 0 ? 'dr' : 'cr', amt: Math.abs(v)}));
    const one = e.net !== 0;
    if (one && stage === 2) lines.push({acc: SUSPENSE, side: e.net > 0 ? 'cr' : 'dr', amt: Math.abs(e.net)});
    lines.sort((a, b) => (a.side === b.side ? 0 : a.side === 'dr' ? -1 : 1));
    return {kind: c.kind, sub: c.sub, sided: one ? 'one' : 'two', note: one && stage === 1, lines, profit: profitEffect(e.fix), should: e.should, done: e.done, fix: e.fix};
  }

  /** is the learner's rectification right? rows: [{acc, side, amt}] (paise). Judged by the net effect on each account. */
  function check(base, err, stage, rows) {
    const sol = solution(base, err, stage), mine = new Map();
    for (const r of rows) { if (!r.acc || !r.side || !(r.amt > 0)) return {ok: false, why: 'Fill in every line: account, debit or credit, and amount.'}; add(mine, r.acc, r.side === 'dr' ? r.amt : -r.amt); }
    const sus = mine.get(SUSPENSE) || 0;
    if (stage === 1 && sus) return {ok: false, why: 'Before the trial balance there is no Suspense A/c: a one-sided error is corrected by a note in the account itself.'};
    const wrong = [];
    new Set([...sol.fix.keys(), ...mine.keys()]).forEach(a => { if (a !== SUSPENSE && (mine.get(a) || 0) !== (sol.fix.get(a) || 0)) wrong.push(a); });
    const bal = [...mine.values()].reduce((s, v) => s + v, 0);
    if (wrong.length) return {ok: false, why: `Not right yet for: ${wrong.map(a => AC().label(a)).join(', ')}. Compare what should have been recorded with what was recorded.`, wrong};
    if (stage === 2 && bal !== 0) return {ok: false, why: 'Debits and credits must be equal. After the trial balance, a one-sided error takes its missing side to the Suspense A/c.'};
    if (stage === 1 && !sol.note && bal !== 0) return {ok: false, why: 'This error touched two accounts, so it needs a full journal entry with equal debits and credits.'};
    return {ok: true, sol};
  }

  /** words for one error, in the style of a textbook question */
  function describe(base, err) {
    const j = n => jeOf(base, n), amt = n => j(n).lines.filter(l => l.side === 'dr').reduce((s, l) => s + l.amt, 0);
    const what = n => `${j(n).narration} ₹${F(amt(n))}`, L = a => AC().label(a);
    const line = x => j(x.txn).lines.find(l => l.acc === x.acc);
    switch (err.type) {
      case 'omitAll': return `${what(err.txn)} was not recorded in the books at all.`;
      case 'omitPost': return `${what(err.txn)} was not posted to ${L(err.acc)}.`;
      case 'wrongSide': { const l = line(err); return `${what(err.txn)} was posted to the ${l.side === 'dr' ? 'credit' : 'debit'} side of ${L(err.acc)}.`; }
      case 'wrongAmt': return `${what(err.txn)} was posted to ${L(err.acc)} as ₹${F(err.amt)}.`;
      case 'journalAmt': return `${what(err.txn)} was recorded in the journal as ₹${F(err.amt)}.`;
      case 'reverse': return `${what(err.txn)} was recorded with the debit and credit the wrong way round.`;
      case 'principle': return `${what(err.txn)} was ${line(err).side === 'dr' ? 'debited' : 'credited'} to ${L(err.to)}.`;
      case 'wrongAcc': return `${what(err.txn)} was ${line(err).side === 'dr' ? 'debited' : 'credited'} to ${L(err.to)} instead of ${L(err.acc)}.`;
      case 'compensating': { const [a, b] = err.parts, x = a.amt - line(a).amt;
        return `${L(a.acc)} was over-${line(a).side === 'dr' ? 'debited' : 'credited'} by ₹${F(Math.abs(x))} (transaction ${a.txn}) and ${L(b.acc)} was over-${line(b).side === 'dr' ? 'debited' : 'credited'} by ₹${F(Math.abs(b.amt - line(b).amt))} (transaction ${b.txn}).`; }
      default: return 'No error.';
    }
  }
  /** "(Being …, now rectified)" */
  function narration(base, err) {
    const n = (err.txn || err.parts[0].txn), t = jeOf(base, n).narration.toLowerCase();
    return {omitAll: `${t}, omitted earlier, now recorded`}[err.type] || `error in recording ${t}, now rectified`;
  }

  /** apply rectifying lines (plus the Suspense opening) to the erroneous ledger balances → corrected balances and trial balance */
  function apply(wrong, all, opts) {
    const bal = new Map(); Object.values(wrong.ledger).forEach(a => bal.set(a.acc, a.bal));
    const sus = -wrong.tb.difference; // Dr total bigger → Suspense credit (negative); none before the trial balance (stage 1)
    if (sus && !(opts && opts.stage === 1)) bal.set(SUSPENSE, sus);
    all.forEach(l => add(bal, l.acc, signed(l)));
    const rows = [...bal.entries()].filter(([, v]) => v);
    const dr = rows.filter(([, v]) => v > 0).reduce((s, [, v]) => s + v, 0), cr = -rows.filter(([, v]) => v < 0).reduce((s, [, v]) => s + v, 0);
    return {bal, suspense: bal.get(SUSPENSE) || 0, totalDr: dr, totalCr: cr, agrees: dr === cr};
  }

  AU.rectify = {SUSPENSE, jeOf, KINDS, CLASS, effects, solution, check, describe, narration, apply, profitEffect, isPL};
});
