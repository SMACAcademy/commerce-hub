/* Accounting Universe engine — depreciation (Class 11, Chapter 15). No DOM. Money in integer paise.
   AU.dep.solve(spec) works a fixed-asset problem the way the notes do: a working-note schedule per item and year, every
   journal entry, and the ledger accounts year by year (with b/d and c/d).
   spec = {name: 'Machinery', method: 'SLM'|'WDV', rate: percent p.a., recording: 'asset'|'provision', start: first financial
           year (2023 = 2023-24), years: n, pay: 'Bank', items: [{id, date, cost, label?}], sales: [{id, date, price}]}
   Conventions (notes 15.8–15.10): the year runs April–March; months are counted from the date of purchase to 31 March, and
   up to the date of sale (bought on the 1st → that month counts; sold on the last day → that month counts; sold on the 1st →
   it does not). SLM is on original cost; WDV on the book value at the start of the year (or cost, if bought in the year).
   Depreciation is charged up to the date of sale before the profit or loss is found. Amounts are rounded half-up to the paisa. */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const M = () => AU.money;

  /* ---------- months ---------- */
  const parse = d => { const [y, m, dd] = d.split('-').map(Number); return {y, m, d: dd}; };
  const lastDay = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  /** a month boundary as a count of months: the start of the month a date opens (purchase) or the end it closes (sale) */
  function boundary(date, kind) {
    const {y, m, d} = parse(date), here = y * 12 + (m - 1);
    if (kind === 'from') return d <= 15 ? here : here + 1;               // bought on the 1st: that month counts
    return d === lastDay(y, m) || d > 15 ? here + 1 : here;              // sold on the last day: that month counts; on the 1st: not
  }
  const fyFrom = y => y * 12 + 3, fyTo = y => (y + 1) * 12 + 3;           // 1 April y … 31 March y+1
  const fyOf = date => { const {y, m} = parse(date); return m >= 4 ? y : y - 1; };
  const months = (a, b) => Math.max(0, b - a);
  const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const fyEnd = y => iso(y + 1, 3, 31), fyBegin = y => iso(y, 4, 1);
  const dep = (base, rate, m) => M().mulDiv(base, Math.round(rate * 100) * m, 120000);   // base × rate% × m/12, half-up

  function solve(spec) {
    const S = Object.assign({name: 'Machinery', recording: 'asset', pay: 'Bank', sales: []}, spec);
    const A = `${S.name} A/c`, PROV = 'Provision for Depreciation A/c', DISP = `${S.name} Disposal A/c`, DEP = 'Depreciation A/c', PL = 'Profit and Loss A/c', BANK = `${S.pay} A/c`;
    const items = S.items.map(it => Object.assign({label: it.id, wdv: it.cost, acc: 0, sold: null}, it));
    const byId = Object.fromEntries(items.map(it => [it.id, it]));
    const years = [];
    for (let k = 0; k < S.years; k++) {
      const y = S.start + k, F = fyFrom(y), T = fyTo(y), entries = [], rows = [], sales = [];
      const E = (date, lines, narration) => entries.push({date, lines: lines.map(([acc, side, amt]) => ({acc, side, amt})), narration});
      // purchases in the year, in date order
      items.filter(it => fyOf(it.date) === y).sort((a, b) => a.date.localeCompare(b.date)).forEach(it =>
        E(it.date, [[A, 'dr', it.cost], [BANK, 'cr', it.cost]], `${it.label} purchased${it.note ? ' — ' + it.note : ''}`));
      let yearDep = 0;
      // sales in the year: depreciation up to the date of sale, then the disposal
      (S.sales || []).filter(s => fyOf(s.date) === y).sort((a, b) => a.date.localeCompare(b.date)).forEach(s => {
        const it = byId[s.id], from = Math.max(F, boundary(it.date, 'from')), m = months(from, boundary(s.date, 'to'));
        const base = S.method === 'SLM' ? it.cost : it.wdv, d = dep(base, S.rate, m);
        it.acc += d; it.wdv -= d; yearDep += d;
        const bv = it.wdv, result = s.price - bv;      // + profit, − loss
        sales.push({id: it.id, label: it.label, date: s.date, months: m, dep: d, acc: it.acc, bookValue: bv, price: s.price, result});
        rows.push({id: it.id, label: it.label, opening: bv + d, months: m, dep: d, closing: null, sold: s.date});
        if (S.recording === 'asset') {
          if (d) E(s.date, [[DEP, 'dr', d], [A, 'cr', d]], `depreciation on ${it.label} for ${m} months up to the date of sale`);
          E(s.date, [[BANK, 'dr', s.price], [A, 'cr', s.price]], `${it.label} sold`);
          if (result < 0) E(s.date, [[PL, 'dr', -result], [A, 'cr', -result]], `loss on sale of ${it.label} transferred to Profit and Loss A/c`);
          if (result > 0) E(s.date, [[A, 'dr', result], [PL, 'cr', result]], `profit on sale of ${it.label} transferred to Profit and Loss A/c`);
        } else {
          if (d) E(s.date, [[DEP, 'dr', d], [PROV, 'cr', d]], `depreciation on ${it.label} for ${m} months up to the date of sale`);
          E(s.date, [[DISP, 'dr', it.cost], [A, 'cr', it.cost]], `original cost of ${it.label} transferred to ${DISP.replace(' A/c', ' Account')}`);
          E(s.date, [[PROV, 'dr', it.acc], [DISP, 'cr', it.acc]], `accumulated depreciation on ${it.label} transferred`);
          E(s.date, [[BANK, 'dr', s.price], [DISP, 'cr', s.price]], `${it.label} sold`);
          if (result < 0) E(s.date, [[PL, 'dr', -result], [DISP, 'cr', -result]], `loss on sale of ${it.label} transferred to Profit and Loss A/c`);
          if (result > 0) E(s.date, [[DISP, 'dr', result], [PL, 'cr', result]], `profit on sale of ${it.label} transferred to Profit and Loss A/c`);
        }
        it.sold = s.date;
      });
      // year-end depreciation on everything still held
      let endDep = 0; const parts = [];
      items.filter(it => !it.sold && fyOf(it.date) <= y).forEach(it => {
        const from = Math.max(F, boundary(it.date, 'from')), m = months(from, T), base = S.method === 'SLM' ? it.cost : it.wdv;
        const d = it.wdv <= 0 ? 0 : Math.min(it.wdv, dep(base, S.rate, m));
        rows.push({id: it.id, label: it.label, opening: it.wdv, months: m, dep: d, closing: it.wdv - d, sold: null});
        it.acc += d; it.wdv -= d; endDep += d; if (d) parts.push(`${it.label} ${M().format(d)}`);
      });
      yearDep += endDep;
      if (endDep) E(fyEnd(y), [[DEP, 'dr', endDep], [S.recording === 'asset' ? A : PROV, 'cr', endDep]], `depreciation for the year${parts.length > 1 ? ' (' + parts.join(' + ') + ')' : ''}`);
      if (yearDep) E(fyEnd(y), [[PL, 'dr', yearDep], [DEP, 'cr', yearDep]], 'depreciation transferred to Profit and Loss A/c');
      entries.sort((a, b) => a.date.localeCompare(b.date));   // the journal is in date order (same-day entries keep their order)
      const held = items.filter(it => !it.sold && fyOf(it.date) <= y);
      years.push({y, label: `${y}-${String((y + 1) % 100).padStart(2, '0')}`, entries, rows, sales, dep: yearDep,
        assetBal: S.recording === 'asset' ? held.reduce((t, it) => t + it.wdv, 0) : held.reduce((t, it) => t + it.cost, 0),
        provBal: held.reduce((t, it) => t + it.acc, 0), bookValue: held.reduce((t, it) => t + it.wdv, 0)});
    }
    return {spec: S, names: {A, PROV, DISP, DEP, PL, BANK}, years, ledgers: ledgers(years, S.recording === 'asset' ? [A, DEP] : [A, PROV, DISP, DEP])};
  }

  /** post each year's entries into the named accounts; balance each account at 31 March (c/d) and bring it down (b/d) */
  function ledgers(years, names, opening) {
    const out = {};
    names.forEach(acc => {
      let open = (opening && opening[acc]) || 0; const blocks = [];   // opening: signed (debit − credit) balance on the first 1 April
      years.forEach(Y => {
        const dr = [], cr = [];
        if (open > 0) dr.push({date: fyBegin(Y.y), particulars: 'To Balance b/d', amt: open, k: 'bd'});
        if (open < 0) cr.push({date: fyBegin(Y.y), particulars: 'By Balance b/d', amt: -open, k: 'bd'});
        Y.entries.forEach(e => e.lines.filter(l => l.acc === acc).forEach(l => {
          const others = e.lines.filter(o => o.side !== l.side);
          (l.side === 'dr' ? dr : cr).push({date: e.date, particulars: (l.side === 'dr' ? 'To ' : 'By ') + others.map(o => o.acc).join(', '), amt: l.amt});
        }));
        const sum = a => a.reduce((t, x) => t + x.amt, 0), close = sum(dr) - sum(cr);
        if (!dr.length && !cr.length) { blocks.push(null); return; }
        if (close > 0) cr.push({date: fyEnd(Y.y), particulars: 'By Balance c/d', amt: close, k: 'cd'});
        if (close < 0) dr.push({date: fyEnd(Y.y), particulars: 'To Balance c/d', amt: -close, k: 'cd'});
        blocks.push({y: Y.y, label: Y.label, dr, cr, total: Math.max(sum(dr), sum(cr)), close});
        open = close;
      });
      out[acc] = {blocks, closing: open};
    });
    return out;
  }

  AU.dep = {solve, boundary, months, fyOf, dep, fyEnd, fyBegin, ledgers};
});
