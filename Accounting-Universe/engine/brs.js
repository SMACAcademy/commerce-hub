/* Accounting Universe engine — Bank Reconciliation Statement (Class 11, Chapter 13). No DOM. Money in integer paise.
   A balance is signed: + favourable (Dr. in the cash book, Cr. in the pass book), − overdraft.
   Every item has an effect d on "pass book − cash book": PB = CB + Σ d·amt. Starting from the cash book an item with d = +1 goes
   in the Plus column; starting from the pass book everything is reversed. The starting balance goes in Plus if favourable, Minus
   if an overdraft, and Plus − Minus is the other balance (negative ⇒ overdraft) — notes 13.5.
   AU.brs.KINDS               every kind of item: d, whether it goes into the amended cash book, its BRS wording and the reason.
   AU.brs.statement(spec)     {from 'cb'|'pb', bal, items} → rows, Plus/Minus totals, result, labels and the Add/Less format.
   AU.brs.amended(bal, items) the amended cash book (bank column) for the items the firm must record.
   AU.brs.solve(spec)         a whole problem: amended cash book first when spec.amend, then the BRS of what is left.
   AU.brs.match(spec)         extracts of the cash book and the pass book → ticks, the unticked items and the BRS (notes Ill. 8).
   AU.brs.fromBusiness(biz)   a running business's bank column, and the bank's statement of the same month (cheques take days). */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const M = () => AU.money;
  const P = s => s && s.replace(/ A\/c$/, '');
  /* group: tf = timing, recorded by the firm only · tb = timing, by the bank only · ef = error by the firm · eb = error by the bank */
  const KINDS = {
    unpresented: {d: 1, amend: false, group: 'tf', label: 'Cheques issued but not presented for payment', why: 'The firm deducted it in the cash book when the cheque was issued; the bank has not paid it yet'},
    uncollected: {d: -1, amend: false, group: 'tf', label: 'Cheques deposited but not yet collected', why: 'The firm added it in the cash book when it was deposited; the bank has not credited it yet'},
    charges: {d: -1, amend: true, group: 'tb', acc: 'Bank Charges A/c', label: 'Bank charges debited by the bank', why: 'Only the bank has recorded it, as a debit (withdrawal)'},
    interestOD: {d: -1, amend: true, group: 'tb', acc: 'Interest on Overdraft A/c', label: 'Interest on overdraft debited by the bank', why: 'Only the bank has recorded it, as a debit'},
    standing: {d: -1, amend: true, group: 'tb', label: 'Payment by the bank under standing instructions', why: 'The bank paid it on the firm’s instructions; the firm records it only when it sees the pass book'},
    dishonour: {d: -1, amend: true, group: 'tb', label: 'Cheque deposited, dishonoured — not in the cash book', why: 'The bank has taken back (debited) the amount of the dishonoured cheque; the cash book still shows it as received'},
    interestCr: {d: 1, amend: true, group: 'tb', acc: 'Interest A/c', label: 'Interest credited by the bank', why: 'Only the bank has recorded it, as a credit (deposit)'},
    dividend: {d: 1, amend: true, group: 'tb', acc: 'Dividend A/c', label: 'Dividend collected by the bank', why: 'Only the bank has recorded it, as a credit'},
    billCollected: {d: 1, amend: true, group: 'tb', acc: 'Bills Receivable A/c', label: 'Bill receivable collected by the bank', why: 'Only the bank has recorded it, as a credit'},
    directDeposit: {d: 1, amend: true, group: 'tb', label: 'Amount deposited directly into the bank by a customer', why: 'The customer paid straight into the bank; the firm has not recorded it yet'},
    drUnder: {d: 1, amend: true, group: 'ef', acc: 'Undercasting of debit side', label: 'Debit (receipts) side of the bank column cast short', why: 'Receipts were totalled short, so the cash book balance is too low'},
    drOver: {d: -1, amend: true, group: 'ef', acc: 'Overcasting of debit side', label: 'Debit (receipts) side of the bank column overcast', why: 'Receipts were totalled too high, so the cash book balance is too high'},
    crUnder: {d: -1, amend: true, group: 'ef', acc: 'Undercasting of credit side', label: 'Credit (payments) side of the bank column cast short', why: 'Payments were totalled short, so the cash book balance is too high'},
    crOver: {d: 1, amend: true, group: 'ef', acc: 'Overcasting of credit side', label: 'Credit (payments) side of the bank column overcast', why: 'Payments were totalled too high, so the cash book balance is too low'},
    cashCol: {d: 1, amend: true, group: 'ef', label: 'Cheque deposited but entered in the cash column', why: 'The money is in the bank, but the bank column of the cash book does not show it'},
    recOmit: {d: 1, amend: true, group: 'ef', label: 'Cheque deposited and collected, not recorded in the cash book', why: 'The bank has credited it; the cash book has missed a receipt'},
    payOmit: {d: -1, amend: true, group: 'ef', label: 'Cheque issued and paid, not recorded in the cash book', why: 'The bank has paid it; the cash book has missed a payment'},
    payWrong: {amend: true, group: 'ef', label: 'Cheque issued, recorded at a wrong amount in the cash book'},
    recWrong: {amend: true, group: 'ef', label: 'Cheque received, recorded at a wrong amount in the cash book'},
    bankWrongCr: {d: 1, amend: false, group: 'eb', label: 'Wrong credit given by the bank', why: 'The bank credited the firm with money that is not the firm’s, so the pass book balance is too high'},
    bankWrongDr: {d: -1, amend: false, group: 'eb', label: 'Wrong debit made by the bank', why: 'The bank debited the firm with an amount that is not the firm’s, so the pass book balance is too low'},
    bankTwice: {d: -1, amend: false, group: 'eb', label: 'Cheque debited twice by the bank', why: 'The bank debited one cheque twice, so the pass book balance is too low'},
  };
  const GROUPS = {tf: 'Timing — recorded by the firm, not yet by the bank', tb: 'Timing — recorded by the bank, not yet by the firm', ef: 'Error in the cash book (by the firm)', eb: 'Error in the pass book (by the bank)'};

  /** an item with its amount, effect d (±1), whether it is amended, and its wording */
  function resolve(it) {
    const k = KINDS[it.kind];
    if (!k) throw new AU.AUError(`Unknown BRS item: ${it.kind}`);
    let amt = it.amt, d = k.d, why = k.why, label = k.label;
    if (it.of != null) amt = it.of - (it.done || 0);
    if (it.kind === 'payWrong' || it.kind === 'recWrong') {
      if (it.actual == null || it.recorded == null || it.actual === it.recorded) throw new AU.AUError('A wrong amount needs the actual and the recorded figure.');
      amt = Math.abs(it.actual - it.recorded);
      const more = it.recorded > it.actual;
      // a payment recorded too high (or a receipt recorded too low) leaves the cash book balance too low → PB is higher
      d = (it.kind === 'payWrong') === more ? 1 : -1;
      const what = it.kind === 'payWrong' ? 'payment' : 'receipt';
      why = `The ${what} was recorded ${more ? 'in excess' : 'short'} by ${M().format(amt)}, so the cash book balance is too ${d > 0 ? 'low' : 'high'}`;
      label = `Cheque ${it.kind === 'payWrong' ? 'issued' : 'received'} ₹${M().format(it.actual)} recorded as ₹${M().format(it.recorded)} (${what} ${more ? 'overstated' : 'understated'} by ₹${M().format(amt)})`;
    }
    if (!(amt > 0)) throw new AU.AUError('Every BRS item needs an amount more than zero.');
    if (it.of != null && it.done) label += ` (${M().format(it.of)} − ${M().format(it.done)})`;
    const acc = it.acc || k.acc || it.party || 'Sundries A/c';
    return Object.assign({}, it, {amt, d, amend: k.amend, group: k.group, label: it.label || label, why, acc});
  }

  const BOOK = {cb: 'Cash Book', pb: 'Pass Book'};
  /** the wording of a balance: favourable or overdraft, with its side in that book */
  function balLabel(book, v, pre) {
    const fav = v >= 0, side = book === 'cb' ? (fav ? 'Dr.' : 'Cr.') : (fav ? 'Cr.' : 'Dr.');
    return `${fav ? 'Balance' : 'Overdraft'} as per ${pre ? pre + ' ' : ''}${BOOK[book]} (${side})`;
  }
  /** the reason an item goes where it goes, from either book */
  function reason(it, from) {
    const r = resolve(it), cbSide = r.d > 0 ? 'plus' : 'minus', side = from === 'cb' ? cbSide : (cbSide === 'plus' ? 'minus' : 'plus');
    const other = from === 'cb' ? 'pass book' : 'cash book', higher = (from === 'cb') === (r.d > 0);
    return {side, text: `${r.why}. So the ${other} balance is ${higher ? 'more' : 'less'} than the ${from === 'cb' ? 'cash book' : 'pass book'} balance → ${side === 'plus' ? 'Plus (add)' : 'Minus (deduct)'}.`};
  }

  function statement(spec) {
    const from = spec.from === 'pb' ? 'pb' : 'cb', to = from === 'cb' ? 'pb' : 'cb', start = spec.bal;
    if (!Number.isInteger(start)) throw new AU.AUError('Give the starting balance.');
    const rows = (spec.items || []).map(resolve).map(r => Object.assign(r, {side: (from === 'cb') === (r.d > 0) ? 'plus' : 'minus'}));
    const sum = s => rows.filter(r => r.side === s).reduce((t, r) => t + r.amt, 0);
    const plusItems = sum('plus'), minusItems = sum('minus');
    const plus = (start > 0 ? start : 0) + plusItems, minus = (start < 0 ? -start : 0) + minusItems, result = plus - minus;
    // independent check: PB = CB + Σ d·amt
    const direct = start + (from === 'cb' ? 1 : -1) * rows.reduce((t, r) => t + r.d * r.amt, 0);
    if (direct !== result) throw new AU.AUError('BRS does not reconcile.');
    // Add/Less format: an overdraft written as a positive figure reverses every item (notes 13.5, overdraft traps)
    const od = start < 0, add = rows.filter(r => r.side === (od ? 'minus' : 'plus')), less = rows.filter(r => r.side === (od ? 'plus' : 'minus'));
    const addT = add.reduce((t, r) => t + r.amt, 0), lessT = less.reduce((t, r) => t + r.amt, 0), al = Math.abs(start) + addT - lessT;
    return {from, to, start, rows, plusItems, minusItems, plus, minus, result,
      startLabel: balLabel(from, start, spec.amended ? 'Amended' : ''), endLabel: balLabel(to, result), od: result < 0,
      addLess: {od, start: Math.abs(start), add, less, addT, lessT, sub: Math.abs(start) + addT, result: al, flips: al < 0}};
  }

  /** amended cash book (bank column): opening, the items the firm must record (To on the debit side, By on the credit side), c/d */
  function amended(bal, items, dates) {
    const D = dates || {}, rows = items.map(resolve).filter(r => r.amend);
    const dr = [], cr = [];
    if (bal >= 0) dr.push({date: D.open, p: 'To Balance b/d', amt: bal, k: 'bd'}); else cr.push({date: D.open, p: 'By Balance b/d (overdraft)', amt: -bal, k: 'bd'});
    rows.forEach(r => {
      const name = /casting/.test(r.acc) ? r.acc : `${P(r.acc)} A/c`.replace(/ A\/c A\/c$/, ' A/c');
      const p = /casting/.test(r.acc) ? r.acc : r.kind === 'dishonour' ? `${P(r.acc)} (cheque dishonoured)` : r.kind === 'directDeposit' ? `${P(r.acc)} (direct deposit)` : r.kind === 'cashCol' ? `${P(r.acc)} (cheque entered in cash column)` : name;
      (r.d > 0 ? dr : cr).push({date: D.end, p: (r.d > 0 ? 'To ' : 'By ') + p, amt: r.amt, item: r});
    });
    const close = bal + rows.reduce((t, r) => t + r.d * r.amt, 0);
    if (close >= 0) cr.push({date: D.end, p: 'By Balance c/d', amt: close, k: 'cd'}); else dr.push({date: D.end, p: 'To Balance c/d (overdraft)', amt: -close, k: 'cd'});
    const tot = dr.reduce((t, x) => t + x.amt, 0);
    if (tot !== cr.reduce((t, x) => t + x.amt, 0)) throw new AU.AUError('Amended cash book does not balance.');
    return {dr, cr, open: bal, close, tot, rows};
  }

  /** a whole problem: amend first (from the cash book only), then the BRS with what is left */
  function solve(spec) {
    const items = spec.items || [];
    if (spec.amend && spec.from === 'pb') throw new AU.AUError('The amended cash book starts from the cash book balance.');
    const all = statement({from: spec.from, bal: spec.bal, items});
    if (!spec.amend) {
      const out = {spec, brs: all, result: all.result};
      if (spec.from !== 'pb') out.amendedClose = amended(spec.bal, items).close;
      return out;
    }
    const am = amended(spec.bal, items, spec.dates), rest = items.filter(i => !resolve(i).amend);
    const brs = statement({from: 'cb', bal: am.close, items: rest, amended: true});
    if (brs.result !== all.result) throw new AU.AUError('Amended route and direct route disagree.');
    return {spec, amended: am, amendedClose: am.close, brs, direct: all, result: brs.result};
  }

  /** extracts: cb {open, rows [{date, side dr|cr, p, amt, ref}]}, pb {open, rows [{date, p, wd|dep, ref, kind}]}, prior [{ref, kind, amt, p}] */
  function match(spec) {
    const cb = spec.cb, pb = spec.pb, prior = spec.prior || [];
    const pbUsed = new Set(), cbTick = cb.rows.map(() => false), pbTick = pb.rows.map(() => false), pbWith = pb.rows.map(() => null);
    cb.rows.forEach((r, i) => {
      const j = pb.rows.findIndex((x, jj) => !pbUsed.has(jj) && x.ref && x.ref === r.ref && (r.side === 'dr' ? x.dep : x.wd) === r.amt);
      if (j >= 0) { pbUsed.add(j); cbTick[i] = true; pbTick[j] = true; pbWith[j] = 'cb'; }
    });
    const priorOut = prior.map(p => {
      const j = pb.rows.findIndex((x, jj) => !pbUsed.has(jj) && x.ref === p.ref && (p.kind === 'unpresented' ? x.wd : x.dep) === p.amt);
      if (j >= 0) { pbUsed.add(j); pbTick[j] = true; pbWith[j] = 'prior'; }
      return Object.assign({}, p, {cleared: j >= 0});
    });
    let run = pb.open;
    const pbRows = pb.rows.map((x, j) => { run += (x.dep || 0) - (x.wd || 0); return Object.assign({}, x, {bal: run, tick: pbTick[j], with: pbWith[j]}); });
    const drT = cb.rows.filter(r => r.side === 'dr').reduce((t, r) => t + r.amt, 0), crT = cb.rows.filter(r => r.side === 'cr').reduce((t, r) => t + r.amt, 0);
    const cbClose = cb.open + drT - crT, pbClose = run;
    const items = [];
    const nm = r => r.p.replace(/^(To|By) /, '');
    cb.rows.forEach((r, i) => { if (!cbTick[i]) items.push({kind: r.side === 'cr' ? 'unpresented' : 'uncollected', amt: r.amt, label: r.side === 'cr' ? `Cheque issued — ${nm(r)} — not yet presented for payment` : `Cheque deposited — ${nm(r)} — not yet collected`, text: r.side === 'cr' ? `${r.p} — cheque issued, not yet presented` : `${r.p} — deposited, not yet collected`, src: 'cb', at: i}); });
    priorOut.filter(p => !p.cleared).forEach(p => items.push({kind: p.kind, amt: p.amt, label: `${p.p} — still not ${p.kind === 'unpresented' ? 'presented' : 'collected'}`, text: `${p.p} — from last month, still outstanding`, src: 'prior'}));
    pbRows.forEach((x, j) => { if (!x.tick) items.push({kind: x.kind, amt: x.dep || x.wd, party: x.party, acc: x.acc, label: `${x.p} — ${x.dep ? 'credited' : 'debited'} by the bank only`, text: `${x.p} — in the pass book only`, src: 'pb', at: j}); });
    const brs = statement({from: 'cb', bal: cbClose, items});
    if (brs.result !== pbClose) throw new AU.AUError('The extracts do not reconcile — check the pass book items.');
    return {cbRows: cb.rows.map((r, i) => Object.assign({}, r, {tick: cbTick[i]})), pbRows, prior: priorOut, items, cbOpen: cb.open, pbOpen: pb.open, drT, crT, cbClose, pbClose, brs};
  }

  /* ---------- a running business: its bank column and the bank's statement ---------- */
  const addDays = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  const mix = (s, i) => { let h = 2166136261 ^ s; for (const c of String(i)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
  function fromBusiness(biz, opts) {
    const o = Object.assign({seed: 1}, opts), k = biz.books(), acct = k.ledger.bank;
    const posts = acct ? acct.postings : [];
    const end = k.txns.length ? k.txns[k.txns.length - 1].date : null;
    if (!end || !posts.length) return null;
    const AC = AU.accounts, cbRows = [], pbRows = [];
    let chq = 100;
    posts.forEach((p, i) => {
      const contra = p.contra, isCash = contra === 'cash', name = contra === 'sundries' ? 'Sundries' : AC.label(contra);
      const ref = `t${p.jeId}-${i}`, slow = mix(o.seed, ref);
      if (p.side === 'dr') {
        cbRows.push({date: p.date, side: 'dr', p: `To ${name}`, amt: p.amt, ref});
        const lag = isCash ? 0 : 1 + Math.floor(slow * 4);   // cash deposited is credited the same day; a cheque takes 1–4 days to clear
        pbRows.push({date: addDays(p.date, lag), p: isCash ? 'Cash deposited' : `${name}${/s$/.test(name) ? '’' : '’s'} cheque`, dep: p.amt, ref});
      } else {
        chq += 1;
        cbRows.push({date: p.date, side: 'cr', p: isCash ? `By ${name} (self cheque)` : `By ${name} (chq ${chq})`, amt: p.amt, ref});
        const lag = isCash ? 0 : 1 + Math.floor(slow * 5);   // the payee takes 1–5 days to present it
        pbRows.push({date: addDays(p.date, lag), p: isCash ? 'Self cheque — cash withdrawn' : `Cheque no. ${chq}`, wd: p.amt, ref});
      }
    });
    const scale = Math.max(1, Math.round(posts.reduce((t, p) => Math.max(t, p.amt), 0) / M().rs(100000)));
    pbRows.push({date: end, p: 'Bank charges', wd: M().rs(50 * (1 + Math.floor(mix(o.seed, 'c') * 8)) * scale), kind: 'charges'});
    const live = pbRows.filter(x => x.date <= end), endBal = live.reduce((t, x) => t + (x.dep || 0) - (x.wd || 0), 0);
    if (endBal > 0) pbRows.push({date: end, p: 'Interest credited', dep: Math.max(M().rs(10), Math.round(endBal * 0.004 / 100) * 100), kind: 'interestCr'});
    const inMonth = pbRows.filter(x => x.date <= end).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    const spec = {cb: {open: 0, rows: cbRows}, pb: {open: 0, rows: inMonth}, end, start: posts[0].date};
    return Object.assign({spec, name: biz.name}, match(spec));
  }

  /** a pack problem (rupees) → its solution (paise) */
  function solveCase(c) {
    const rs = v => (v == null ? v : M().rs(v));
    const itm = i => Object.assign({}, i, {amt: rs(i.amt), of: rs(i.of), done: rs(i.done), actual: rs(i.actual), recorded: rs(i.recorded)});
    if (c.kind === 'extract') {
      const spec = {cb: {open: rs(c.cb.open), rows: c.cb.rows.map(r => Object.assign({}, r, {amt: rs(r.amt)}))},
        pb: {open: rs(c.pb.open), rows: c.pb.rows.map(r => Object.assign({}, r, {wd: rs(r.wd), dep: rs(r.dep)}))}, prior: (c.prior || []).map(p => Object.assign({}, p, {amt: rs(p.amt)}))};
      const m = match(spec);
      return Object.assign({kind: 'extract', spec, result: m.brs.result, amendedClose: amended(m.cbClose, m.items).close}, m);
    }
    return Object.assign({kind: 'brs'}, solve({from: c.from, bal: rs(c.bal), amend: c.amend, items: c.items.map(itm), dates: {open: c.open || c.date, end: c.date}}));
  }

  AU.brs = {KINDS, GROUPS, resolve, reason, statement, amended, solve, match, fromBusiness, solveCase, balLabel};
});
