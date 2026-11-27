/* Accounting Universe engine — provisions and reserves (Class 11, Chapter 16). No DOM. Money in integer paise.
   AU.prov.pdd(spec)      bad debts and the Provision for Doubtful Debts, year after year, the way the notes do it (16.2):
                          bad debts are transferred to the provision account, and Profit and Loss is charged with
                          bad debts + new provision − old provision (a negative figure is an excess, written back).
                          spec = {start: first financial year (2025 = 2025-26), opening: provision on the first 1 April,
                                  years: [{debtors (as in the trial balance), bdDuring (written off during the year),
                                           bdDate, further (further bad debts at the year end), rate (% on debtors)}]}
   AU.prov.secret(items)  how much profit a secret reserve hides (16.8): each method → shown, proper, hidden.
   AU.prov.reserves(spec) appropriations of profit (16.10): {y, profit, transfers: [{acc, pct | amt, why}], invest: {amt, date}}.
   AU.prov.solveCase(c)   a problem as written in packs (rupees) → the right one of the three, in paise. */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const M = () => AU.money, D = () => AU.dep;
  const pct = (base, rate) => M().mulDiv(base, Math.round(rate * 100), 10000);     // base × rate%, half-up to the paisa
  const fyLabel = y => `${y}-${String((y + 1) % 100).padStart(2, '0')}`;
  const N = {BD: 'Bad Debts A/c', PDD: 'Provision for Doubtful Debts A/c', DEBT: 'Debtors A/c', PL: 'Profit and Loss A/c', BANK: 'Bank A/c', INV: 'Reserve Fund Investment A/c'};

  /* ---------- bad debts and the provision for doubtful debts ---------- */
  function pdd(spec) {
    const S = Object.assign({start: 2025, opening: 0}, spec);
    let old = S.opening;
    const years = S.years.map((Y0, k) => {
      const y = S.start + k, end = D().fyEnd(y), Y = Object.assign({bdDuring: 0, further: 0}, Y0), entries = [];
      const E = (date, lines, narration) => entries.push({date, lines: lines.map(([acc, side, amt]) => ({acc, side, amt})), narration});
      const totalBD = Y.bdDuring + Y.further, base = Y.debtors - Y.further, newPdd = pct(base, Y.rate), charge = totalBD + newPdd - old;
      if (base < 0) throw new AU.AUError('Further bad debts cannot be more than the debtors.');
      if (Y.bdDuring) E(Y.bdDate || end, [[N.BD, 'dr', Y.bdDuring], [N.DEBT, 'cr', Y.bdDuring]], 'bad debts written off during the year');
      if (Y.further) E(end, [[N.BD, 'dr', Y.further], [N.DEBT, 'cr', Y.further]], 'further bad debts written off at the end of the year');
      if (totalBD) E(end, [[N.PDD, 'dr', totalBD], [N.BD, 'cr', totalBD]], 'bad debts transferred to Provision for Doubtful Debts Account');
      if (charge > 0) E(end, [[N.PL, 'dr', charge], [N.PDD, 'cr', charge]], `amount charged to Profit and Loss Account to keep the provision at ${Y.rate}% of debtors`);
      if (charge < 0) E(end, [[N.PDD, 'dr', -charge], [N.PL, 'cr', -charge]], 'excess provision written back to Profit and Loss Account');
      entries.sort((a, b) => a.date.localeCompare(b.date));
      const out = {y, label: fyLabel(y), debtors: Y.debtors, bdDuring: Y.bdDuring, further: Y.further, rate: Y.rate, totalBD, base, oldPdd: old, newPdd, charge, entries,
        // extracts as the notes print them
        pl: charge >= 0
          ? {side: 'dr', lines: [...(Y.bdDuring && Y.further ? [['Bad Debts', Y.bdDuring], ['Add: Further bad debts', Y.further]] : totalBD ? [['Bad Debts', totalBD]] : []),
              [totalBD ? 'Add: New provision' : 'New provision', newPdd], ...(old ? [['Less: Old provision', -old]] : [])], amt: charge}
          : {side: 'cr', lines: [['Old provision', old], ['Less: Bad debts', -totalBD], ['Less: New provision', -newPdd]], amt: -charge},
        bs: {lines: [['Debtors', Y.debtors], ...(Y.further ? [['Less: Further bad debts', -Y.further]] : []), ['Less: Provision for doubtful debts', -newPdd]], net: base - newPdd}};
      old = newPdd;
      return out;
    });
    return {spec: S, names: N, years, ledgers: D().ledgers(years, [N.BD, N.PDD], {[N.PDD]: -S.opening})};
  }

  /* ---------- secret reserve ---------- */
  const R = v => M().format(v, {sym: true});
  const SECRET = {
    dep: {name: 'Excessive depreciation', row: x => ({label: `Depreciation on ${x.what} ${R(x.base)} @ ${x.used}% instead of ${x.proper}%`, shown: pct(x.base, x.used), proper: pct(x.base, x.proper)}), hidden: r => r.shown - r.proper},
    stock: {name: 'Closing stock undervalued', row: x => ({label: 'Closing stock valued below its correct value', shown: x.shown, proper: x.proper}), hidden: r => r.proper - r.shown},
    pdd: {name: 'Over-provision for doubtful debts', row: x => ({label: `Provision for doubtful debts @ ${x.used}% instead of ${x.proper}% on debtors ${R(x.base)}`, shown: pct(x.base, x.used), proper: pct(x.base, x.proper)}), hidden: r => r.shown - r.proper},
    capital: {name: 'Capital expenditure charged to revenue', row: x => ({label: `${x.what} charged to ${x.to}`, shown: x.amt, proper: 0}), hidden: r => r.shown - r.proper},
    liab: {name: 'Liability overstated', row: x => ({label: `${x.what} shown above the amount really owed`, shown: x.shown, proper: x.proper}), hidden: r => r.shown - r.proper},
  };
  function secret(items) {
    const rows = items.map(x => { const k = SECRET[x.m]; if (!k) throw new AU.AUError(`Unknown method: ${x.m}`); const r = Object.assign({m: x.m, method: k.name}, k.row(x)); r.hidden = k.hidden(r); return r; });
    return {rows, total: rows.reduce((t, r) => t + r.hidden, 0)};
  }

  /* ---------- reserves: appropriation of profit ---------- */
  function reserves(spec) {
    const S = Object.assign({transfers: []}, spec), end = D().fyEnd(S.y);
    if (!(S.profit > 0)) throw new AU.AUError('A reserve is an appropriation of profit — with no profit there is nothing to set aside (provisions must still be made).');
    const entries = [], rows = S.transfers.map(t => ({acc: t.acc, why: t.why, pct: t.pct, amt: t.pct != null ? pct(S.profit, t.pct) : t.amt}));
    const total = rows.reduce((s, r) => s + r.amt, 0);
    if (total > S.profit) throw new AU.AUError('The reserves are more than the profit.');
    rows.forEach(r => entries.push({date: end, lines: [{acc: N.PL, side: 'dr', amt: r.amt}, {acc: r.acc, side: 'cr', amt: r.amt}], narration: r.why || `amount transferred to ${r.acc.replace(' A/c', '')}`}));
    if (S.invest) {
      const fundOf = S.invest.of || (rows[0] && rows[0].acc);
      entries.push({date: S.invest.date, lines: [{acc: N.INV, side: 'dr', amt: S.invest.amt}, {acc: N.BANK, side: 'cr', amt: S.invest.amt}], narration: 'amount of reserve invested in Government securities outside the business', of: fundOf});
    }
    return {spec: S, names: N, label: fyLabel(S.y), rows, total, left: S.profit - total, entries};
  }

  /* ---------- a problem (rupees) → a solution (paise) ---------- */
  function solveCase(c) {
    const rs = AU.money.rs;
    if (c.kind === 'pdd') return Object.assign({kind: 'pdd'}, pdd({start: c.start, opening: rs(c.opening || 0),
      years: c.years.map(y => ({debtors: rs(y.debtors), bdDuring: rs(y.bdDuring || 0), bdDate: y.bdDate, further: rs(y.further || 0), rate: y.rate}))}));
    const MONEY = {dep: ['base'], pdd: ['base'], stock: ['shown', 'proper'], liab: ['shown', 'proper'], capital: ['amt']};   // the rest are rates or words
    if (c.kind === 'secret') return Object.assign({kind: 'secret'}, secret(c.items.map(x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, (MONEY[x.m] || []).includes(k) ? rs(v) : v])))));
    if (c.kind === 'reserve') return Object.assign({kind: 'reserve'}, reserves({y: c.y, profit: rs(c.profit), transfers: c.transfers.map(t => Object.assign({}, t, t.amt != null ? {amt: rs(t.amt)} : {})),
      invest: c.invest ? {amt: rs(c.invest.amt), date: c.invest.date} : null}));
    throw new AU.AUError(`Unknown problem kind: ${c.kind}`);
  }

  AU.prov = {pdd, secret, reserves, solveCase, SECRET, names: N, fyLabel};
});
