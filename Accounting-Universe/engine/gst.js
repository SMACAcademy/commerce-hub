/* Accounting Universe engine — Goods and Services Tax (Class 11, Chapter 12). No DOM. Money in integer paise.
   AU.gst.invoice({list, td, extra, amount, rate, type})  taxable value = list − trade discount + freight/packing in the invoice
       (or `amount` given net); intra-State → CGST + SGST (UTGST in a UT without legislature) at half the rate each; inter → IGST.
   AU.gst.setoff(input {C, S, I}, output {C, S, I})  the textbook order (notes 12.7): Input IGST first against Output IGST,
       then CGST, then SGST; Input CGST against CGST then IGST; Input SGST against SGST then IGST — never C ↔ S. Returns the
       steps, one set-off entry per credit used, what is paid in cash and what credit is carried forward.
   AU.gst.month(spec)  journalise a month: rows {date, kind, party, acc, mode, list|amount, td, extra, rate, inter, cost, discount}
       kinds: purchase, sale, purchaseReturn, salesReturn, expense, asset (GST as input), drawings / samples / loss (ITC reversed at
       cost + GST), plain (no GST), receipt (from a customer, with cash discount — GST unchanged). Then set-off and payment. */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const M = () => AU.money;
  const pct = (v, rate) => M().mulDiv(v, Math.round(rate * 100), 10000);        // v × rate %, half-up to the paisa
  const TAX = ['I', 'C', 'S'];

  function invoice(o) {
    const list = o.list != null ? o.list : o.amount, tdAmt = o.td ? pct(list, o.td) : 0, taxable = list - tdAmt + (o.extra || 0);
    const t = {C: 0, S: 0, I: 0};
    if (o.type === 'inter') t.I = pct(taxable, o.rate); else { t.C = pct(taxable, o.rate / 2); t.S = pct(taxable, o.rate / 2); }
    return {list, tdAmt, taxable, tax: t, gst: t.C + t.S + t.I, total: taxable + t.C + t.S + t.I};
  }

  function setoff(input, output, names) {
    const N = Object.assign({C: 'CGST', S: 'SGST', I: 'IGST'}, names), cr = Object.assign({C: 0, S: 0, I: 0}, input), due = Object.assign({C: 0, S: 0, I: 0}, output);
    const ORDER = {I: ['I', 'C', 'S'], C: ['C', 'I'], S: ['S', 'I']}, steps = [], entries = [];
    ['I', 'C', 'S'].forEach(k => {
      const used = [];
      ORDER[k].forEach(o => { const a = Math.min(cr[k], due[o]); if (a > 0) { cr[k] -= a; due[o] -= a; used.push([o, a]); steps.push({credit: k, against: o, amt: a, creditLeft: cr[k], dueLeft: due[o]}); } });
      if (used.length) entries.push({lines: [...used.map(([o, a]) => ({acc: `Output ${N[o]} A/c`, side: 'dr', amt: a})), {acc: `Input ${N[k]} A/c`, side: 'cr', amt: used.reduce((t, x) => t + x[1], 0)}],
        narration: `Input ${N[k]} set off against ${used.map(([o]) => 'Output ' + N[o]).join(' and then ')}`});
    });
    return {steps, entries, pay: due, carry: cr};
  }

  const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
  function month(spec) {
    const S = Object.assign({utgst: false, pay: 'Bank A/c', rows: []}, spec), N = {C: 'CGST', S: S.utgst ? 'UTGST' : 'SGST', I: 'IGST'};
    const input = {C: 0, S: 0, I: 0}, output = {C: 0, S: 0, I: 0}, entries = [], rows = [];
    const counter = r => r.party || (r.mode === 'bank' ? 'Bank A/c' : 'Cash A/c');
    const taxLines = (t, prefix, side) => TAX.filter(k => t[k]).map(k => ({acc: `${prefix} ${N[k]} A/c`, side, amt: t[k]}));
    const how = (r, inv) => inv.gst ? (r.inter ? `IGST @ ${r.rate}%` : `${N.C} and ${N.S} @ ${r.rate / 2}% each`) : 'no GST';
    S.rows.forEach((r, i) => {
      const type = r.inter ? 'inter' : 'intra', E = (lines, narration) => entries.push({date: r.date, lines, narration, row: i});
      let inv = null;
      const add = (book, t, sign) => TAX.forEach(k => { book[k] += sign * t[k]; });
      switch (r.kind) {
        case 'purchase': case 'expense': case 'asset': {
          inv = invoice({list: r.list, amount: r.amount, td: r.td, extra: r.extra, rate: r.rate, type});
          const dr = r.kind === 'purchase' ? 'Purchases A/c' : r.acc;
          E([{acc: dr, side: 'dr', amt: inv.taxable}, ...taxLines(inv.tax, 'Input', 'dr'), {acc: counter(r), side: 'cr', amt: inv.total}],
            `${r.kind === 'purchase' ? 'goods purchased' : r.kind === 'asset' ? `${lc(r.acc.replace(' A/c', ''))} purchased` : `${lc(r.acc.replace(' A/c', ''))} paid`}${r.party ? ` from ${r.party.replace(' A/c', '')} on credit` : r.mode === 'bank' ? ' by cheque' : ' for cash'}${r.td ? `, list price ₹${M().format(r.list)} less ${r.td}% trade discount` : ''}, ${how(r, inv)}`);
          add(input, inv.tax, 1); break;
        }
        case 'sale': {
          inv = invoice({list: r.list, amount: r.amount, td: r.td, extra: r.extra, rate: r.rate, type});
          E([{acc: counter(r), side: 'dr', amt: inv.total}, {acc: 'Sales A/c', side: 'cr', amt: inv.taxable}, ...taxLines(inv.tax, 'Output', 'cr')],
            `goods sold${r.party ? ` to ${r.party.replace(' A/c', '')} on credit` : r.mode === 'bank' ? ' against a cheque' : ' for cash'}${r.td ? `, list price ₹${M().format(r.list)} less ${r.td}% trade discount` : ''}, ${how(r, inv)}`);
          add(output, inv.tax, 1); break;
        }
        case 'purchaseReturn': {
          inv = invoice({amount: r.amount, rate: r.rate, type});
          E([{acc: r.party, side: 'dr', amt: inv.total}, {acc: 'Purchases Return A/c', side: 'cr', amt: inv.taxable}, ...taxLines(inv.tax, 'Input', 'cr')], `goods returned to ${r.party.replace(' A/c', '')} along with GST`);
          add(input, inv.tax, -1); break;
        }
        case 'salesReturn': {
          inv = invoice({amount: r.amount, rate: r.rate, type});
          E([{acc: 'Sales Return A/c', side: 'dr', amt: inv.taxable}, ...taxLines(inv.tax, 'Output', 'dr'), {acc: r.party, side: 'cr', amt: inv.total}], `goods returned by ${r.party.replace(' A/c', '')}`);
          add(output, inv.tax, -1); break;
        }
        case 'drawings': case 'samples': case 'loss': {
          inv = invoice({amount: r.amount, rate: r.rate, type});
          const dr = {drawings: 'Drawings A/c', samples: 'Advertisement A/c', loss: 'Loss by Fire A/c'}[r.kind];
          E([{acc: dr, side: 'dr', amt: inv.total}, {acc: 'Purchases A/c', side: 'cr', amt: inv.taxable}, ...taxLines(inv.tax, 'Input', 'cr')],
            `${{drawings: 'goods withdrawn for personal use', samples: 'goods distributed as free samples', loss: 'goods lost by fire'}[r.kind]} and ITC reversed`);
          add(input, inv.tax, -1); break;
        }
        case 'plain': inv = {taxable: r.amount, tax: {C: 0, S: 0, I: 0}, gst: 0, total: r.amount};
          E([{acc: r.acc, side: 'dr', amt: r.amount}, {acc: counter(r), side: 'cr', amt: r.amount}], r.narration || `${lc(r.acc.replace(' A/c', ''))} paid (no GST)`); break;
        case 'receipt': inv = {taxable: 0, tax: {C: 0, S: 0, I: 0}, gst: 0, total: r.amount + (r.discount || 0)};
          E([{acc: r.mode === 'cash' ? 'Cash A/c' : 'Bank A/c', side: 'dr', amt: r.amount}, ...(r.discount ? [{acc: 'Discount Allowed A/c', side: 'dr', amt: r.discount}] : []), {acc: r.party, side: 'cr', amt: r.amount + (r.discount || 0)}],
            `${r.mode === 'cash' ? 'cash' : 'cheque'} received from ${r.party.replace(' A/c', '')}${r.discount ? ' in full settlement and cash discount allowed' : ''}`); break;
        default: throw new AU.AUError(`Unknown kind: ${r.kind}`);
      }
      rows.push(Object.assign({}, r, inv));
    });
    if ([...Object.values(input), ...Object.values(output)].some(v => v < 0)) throw new AU.AUError('A return or reversal is more than the tax recorded.');
    const so = setoff(input, output, N), end = S.end || (S.rows.length ? S.rows[S.rows.length - 1].date : null);
    const setEntries = S.noSetoff ? [] : so.entries.map(e => Object.assign({date: end}, e));
    const payLines = TAX.filter(k => so.pay[k]).map(k => ({acc: `Output ${N[k]} A/c`, side: 'dr', amt: so.pay[k]}));
    const paid = payLines.reduce((t, l) => t + l.amt, 0);
    if (!S.noSetoff && paid) setEntries.push({date: end, lines: [...payLines, {acc: S.pay, side: 'cr', amt: paid}], narration: 'net GST liability paid'});
    return {spec: S, names: N, rows, entries, setoffEntries: setEntries, all: [...entries, ...setEntries], input, output, steps: so.steps, pay: so.pay, carry: so.carry, paid,
      totalIn: input.C + input.S + input.I, totalOut: output.C + output.S + output.I};
  }

  /** a supply chain (notes Illustration 4): each dealer's output tax, credit and cash paid; total = tax borne by the consumer */
  function chain(stages, rate) {
    let credit = {C: 0, S: 0, I: 0}, total = 0;
    const out = stages.map((s, i) => {
      const type = s.from === s.to ? 'intra' : 'inter', inv = invoice({amount: s.value, rate, type}), so = setoff(credit, inv.tax);
      const paid = so.pay.C + so.pay.S + so.pay.I; total += paid;
      const r = {i, from: s.from, to: s.to, value: s.value, type, tax: inv.tax, gst: inv.gst, credit: Object.assign({}, credit), steps: so.steps, pay: so.pay, paid, added: s.value - (i ? stages[i - 1].value : 0)};
      credit = Object.assign({}, inv.tax);   // the next dealer's input credit is this dealer's output tax
      return r;
    });
    const last = out[out.length - 1];
    // without input credit: each buyer pays tax on a price that already includes the earlier tax
    let carried = 0, cascade = 0;
    stages.forEach((s, i) => { const base = i ? carried + (s.value - stages[i - 1].value) : s.value, t = Math.round(pct(base, rate) / 100) * 100; cascade += t; carried = base + t; });   // whole rupees
    return {stages: out, total, consumer: last.gst, cascade};
  }

  /** a pack problem (rupees) → its solution (paise) */
  function solveCase(c) {
    const rs = v => (v == null ? v : M().rs(v));
    if (c.kind === 'chain') return Object.assign({kind: 'chain'}, chain(c.stages.map(s => Object.assign({}, s, {value: rs(s.value)})), c.rate));
    return Object.assign({kind: 'month'}, month({utgst: c.utgst, noSetoff: c.noSetoff, end: c.end, rows: c.rows.map(r => Object.assign({}, r, {list: rs(r.list), amount: rs(r.amount), extra: rs(r.extra), discount: rs(r.discount)}))}));
  }

  AU.gst = {invoice, setoff, month, chain, solveCase, pct};
});
