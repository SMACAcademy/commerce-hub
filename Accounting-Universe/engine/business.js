/* Accounting Universe engine — the business: an event store (transactions + cursor) with replay, undo/redo,
   edit, branch (What-If) and tracing in both directions. No DOM. */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const AC = () => AU.accounts;

  class Business {
    constructor(o) {
      const x = o || {};
      this.name = x.name || 'ABC Traders';
      this.owner = x.owner || 'Owner';
      this.fyStart = x.fyStart || '2026-04-01';
      this.fyEnd = x.fyEnd || '2027-03-31';
      this.opts = {allowOverdraft: !!x.allowOverdraft, openingStock: x.openingStock || 0};
      this.txns = (x.txns || []).map(t => Object.assign({}, t));
      this.cursor = x.cursor == null ? this.txns.length : x.cursor;
      this.nextId = x.nextId || this.txns.length + 1;
      this._cache = new Map();
      if (this.txns.length) this.books(this.txns.length); // validates loaded data
    }

    get active() { return this.txns.slice(0, this.cursor); }
    get canUndo() { return this.cursor > 0; }
    get canRedo() { return this.cursor < this.txns.length; }

    /** books after the first k transactions (default: up to the cursor). Cached; rebuilt on change. */
    books(k) {
      const n = k == null ? this.cursor : k;
      if (!this._cache.has(n)) this._cache.set(n, AU.books.build(this.txns.slice(0, n), this.opts));
      return this._cache.get(n);
    }
    _reset() { this._cache.clear(); }

    nextDate() { const a = this.active; return a.length ? a[a.length - 1].date : this.fyStart; }

    /** Check a transaction without recording it. Returns {ok, books, txn, warnings} or {ok:false, error}. */
    preview(action, params, meta) {
      const m = meta || {};
      const txn = {id: 'T' + this.nextId, action, params: Object.assign({}, params), date: m.date || this.nextDate(), narration: m.narration || undefined, assumptions: m.assumptions || []};
      try {
        const b = AU.books.build([...this.active, txn], this.opts);
        return {ok: true, txn, books: b, warnings: b.warnings.filter(w => w.txnId === txn.id).map(w => w.text)};
      } catch (e) {
        if (e instanceof AU.AUError) return {ok: false, error: e.message};
        throw e;
      }
    }

    /** Record a transaction. A new transaction after Undo drops the undone ones (like any editor). */
    add(action, params, meta) {
      const r = this.preview(action, params, meta);
      if (!r.ok) return r;
      this.txns = [...this.active, r.txn];
      this.cursor = this.txns.length;
      this.nextId += 1;
      this._reset();
      this._cache.set(this.cursor, r.books);
      return r;
    }

    undo() { if (this.canUndo) this.cursor -= 1; return this.cursor; }
    redo() { if (this.canRedo) this.cursor += 1; return this.cursor; }
    goTo(k) { this.cursor = Math.max(0, Math.min(this.txns.length, k)); return this.cursor; }

    /** Change an earlier transaction; everything after it is replayed. Refused if any later step becomes impossible. */
    edit(id, params, meta) {
      const i = this.txns.findIndex(t => t.id === id);
      if (i < 0) return {ok: false, error: 'No such transaction.'};
      const t = Object.assign({}, this.txns[i], {params: Object.assign({}, params)}, meta || {});
      const list = this.txns.slice(); list[i] = t;
      try { AU.books.build(list, this.opts); } catch (e) {
        if (e instanceof AU.AUError) return {ok: false, error: `That change makes transaction ${(e.info.index || 0) + 1} impossible: ${e.message}`};
        throw e;
      }
      this.txns = list; this._reset(); return {ok: true};
    }

    remove(id) {
      const i = this.txns.findIndex(t => t.id === id);
      if (i < 0) return {ok: false, error: 'No such transaction.'};
      const list = this.txns.filter(t => t.id !== id);
      try { AU.books.build(list, this.opts); } catch (e) {
        if (e instanceof AU.AUError) return {ok: false, error: `Removing it makes a later transaction impossible: ${e.message}`};
        throw e;
      }
      this.txns = list; if (this.cursor > i) this.cursor -= 1; this._reset(); return {ok: true};
    }

    /** KPIs after each of the first 0..cursor transactions (for timelines and charts). */
    series() {
      const out = [];
      for (let k = 0; k <= this.cursor; k++) {
        const b = this.books(k), q = b.kpis;
        out.push({k, txnId: k ? this.txns[k - 1].id : null, date: k ? this.txns[k - 1].date : this.fyStart,
          cash: q.cash, bank: q.bank, liquid: q.cash + q.bank, receivables: q.receivables, payables: q.payables, loans: q.loans,
          equity: b.equation.equity, totalAssets: b.equation.totalAssets, sales: q.sales, expenses: q.expenses, purchases: q.purchases});
      }
      return out;
    }

    reset() { this.txns = []; this.cursor = 0; this.nextId = 1; this._reset(); }

    /** What-If: an independent copy of the business as it stands at the cursor. */
    fork(name) {
      return new Business({name: name || this.name + ' (what-if)', owner: this.owner, fyStart: this.fyStart, fyEnd: this.fyEnd,
        allowOverdraft: this.opts.allowOverdraft, openingStock: this.opts.openingStock, txns: this.active, nextId: this.nextId});
    }

    toJSON() { return {name: this.name, owner: this.owner, fyStart: this.fyStart, fyEnd: this.fyEnd, allowOverdraft: this.opts.allowOverdraft, openingStock: this.opts.openingStock, txns: this.txns, cursor: this.cursor, nextId: this.nextId}; }
    static fromJSON(j) { return new Business(j); }
  }

  /* ---------- tracing ---------- */
  function effect(acc, side, before) {
    const a = AC().get(acc), up = side === 'dr';
    switch (a.type) {
      case 'asset': return {dir: up ? 'up' : 'down', text: `${a.name} ${up ? 'increases' : 'decreases'} (asset)`};
      case 'liability': return {dir: up ? 'down' : 'up', text: `${a.name} ${up ? 'decreases' : 'increases'} (liability)`};
      case 'capital': return {dir: up ? 'down' : 'up', text: `Capital ${up ? 'decreases' : 'increases'} (owner's claim)`};
      case 'drawings': return {dir: up ? 'up' : 'down', text: `Drawings ${up ? 'increase' : 'decrease'} — the owner's claim ${up ? 'falls' : 'rises'}`};
      case 'revenue': return a.contra ? {dir: up ? 'up' : 'down', text: `${a.name} ${up ? 'increases' : 'decreases'} — it reduces ${AC().get(a.contra).name}`}
        : {dir: up ? 'down' : 'up', text: `${a.name} ${up ? 'decreases' : 'increases'} (income)`};
      case 'expense': return a.contra ? {dir: up ? 'down' : 'up', text: `${a.name} ${up ? 'decreases' : 'increases'} — it reduces ${AC().get(a.contra).name}`}
        : {dir: up ? 'up' : 'down', text: `${a.name} ${up ? 'increase' : 'decrease'}${a.role === 'purchases' ? ' (goods bought for resale)' : ' (expense)'}`};
      case 'party': return up ? (before < 0 ? {dir: 'down', text: `${a.name} is owed less (creditor decreases)`} : {dir: 'up', text: `${a.name} owes us more (debtor increases)`})
        : (before > 0 ? {dir: 'down', text: `${a.name} owes us less (debtor decreases)`} : {dir: 'up', text: `We owe ${a.name} more (creditor increases)`});
      default: return {dir: up ? 'up' : 'down', text: a.name};
    }
  }
  function rule(acc, side) {
    const a = AC().get(acc), dr = side === 'dr';
    if (a.trad === 'personal') return {cls: `Personal${a.pk ? ' (' + a.pk + ')' : ''}`, rule: AC().TRAD_RULE.personal, why: dr ? `${a.name} receives` : `${a.name} gives`};
    if (a.trad === 'real' && a.pk === 'goods') {
      const why = {purchases: dr ? 'Goods come in (bought)' : 'Goods go out (taken out of purchases)', purchasesReturn: dr ? 'Goods come back in' : 'Goods go out (returned to the supplier)',
        sales: dr ? 'Goods come back in (sales reduced)' : 'Goods go out (sold)', salesReturn: dr ? 'Goods come in (returned by the customer)' : 'Goods go out'}[a.role];
      return {cls: 'Real (goods)', rule: AC().TRAD_RULE.real, why, alt: 'Some books call this a nominal account — the debit/credit result is the same.'};
    }
    if (a.trad === 'real') return {cls: 'Real', rule: AC().TRAD_RULE.real, why: dr ? `${a.name} comes in` : `${a.name} goes out`};
    return {cls: 'Nominal', rule: AC().TRAD_RULE.nominal, why: dr ? `${a.name} is an expense / loss` : `${a.name} is an income / gain`};
  }

  /** Everything one transaction touched: entry, postings, equation before/after, TB rows, statement lines. */
  function traceTxn(biz, txnId) {
    const i = biz.txns.findIndex(t => t.id === txnId);
    if (i < 0 || i >= biz.cursor) return null;
    const before = biz.books(i), after = biz.books(i + 1), txn = biz.txns[i];
    const je = after.journal.find(j => j.txnId === txnId) || null;
    const lines = je ? je.lines.map(l => Object.assign({}, l, {label: AC().label(l.acc), effect: effect(l.acc, l.side, before.bal(l.acc)), rule: rule(l.acc, l.side), balBefore: before.bal(l.acc), balAfter: after.bal(l.acc)})) : [];
    const accs = new Set(lines.map(l => l.acc));
    const postings = [...accs].map(acc => ({acc, label: AC().label(acc), rows: after.ledger[acc].postings.filter(p => p.txnId === txnId)}));
    const tb = after.tb.rows.filter(r => accs.has(r.acc));
    // where the transaction ends up: the latest statements (they may need a stock count first)
    const now = biz.books(), s = now.statements, stLines = [];
    if (s.ready) {
      const scan = (where, arr) => arr.forEach(x => { if (x.src.some(a => accs.has(a))) stLines.push({where, key: x.key, label: x.label, amt: x.amt, src: x.src}); });
      scan('Trading A/c', [...s.trading.dr, ...s.trading.cr]); scan('Profit & Loss A/c', [...s.pl.dr, ...s.pl.cr]); scan('Balance Sheet', [...s.bs.liabilities, ...s.bs.assets]);
    }
    return {txn, index: i, je, lines, postings, tb, before, after, statementLines: stLines, statementsReady: s.ready, statementsReason: s.reason || '', valuation: !je ? after.valuations.find(v => v.txnId === txnId) : null,
      equation: {before: before.equation, after: after.equation},
      // stock view when both sides know the goods on hand at cost (purchases always do; sales only if their cost was given)
      equationStock: before.equationStock && after.equationStock ? {before: before.equationStock, after: after.equationStock} : null};
  }

  /** Drill-down: from statement sources (account ids, '@stock', '@pl', '@trading') to postings and original transactions. */
  function drill(books, src) {
    const accs = new Set();
    const tradingAccs = () => books.accounts.filter(a => AC().get(a.acc).group === 'trading').map(a => a.acc);
    const plAccs = () => books.accounts.filter(a => AC().get(a.acc).group === 'pl' || AC().get(a.acc).group === 'trading').map(a => a.acc);
    const extra = [];
    for (const s of src) {
      if (s === '@trading') tradingAccs().forEach(a => accs.add(a));
      else if (s === '@pl') plAccs().forEach(a => accs.add(a));
      else if (s === '@stock') { if (books.stock.txnId) extra.push(books.stock.txnId); else ['purchases', 'purchasesReturn', 'sales', 'salesReturn', 'drawings'].forEach(a => books.ledger[a] && accs.add(a)); }
      else if (books.ledger[s]) accs.add(s);
    }
    const postings = [];
    accs.forEach(acc => books.ledger[acc].postings.forEach(p => postings.push(Object.assign({acc, label: AC().label(acc)}, p))));
    postings.sort((a, b) => a.index - b.index);
    const ids = [...new Set([...postings.map(p => p.txnId), ...extra])];
    return {accounts: [...accs], postings, txns: books.txns.filter(t => ids.includes(t.id))};
  }

  AU.Business = Business;
  AU.trace = {txn: traceTxn, drill, effect, rule};
});
