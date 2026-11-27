/* Accounting Universe engine — money in integer paise. No DOM. */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';

  class AUError extends Error {
    constructor(message, info) { super(message); this.name = 'AUError'; this.info = info || {}; }
  }
  AU.AUError = AUError;

  const isInt = n => Number.isSafeInteger(n);

  /** "1,00,000.50", "₹ 20000", 20000, 20000.5 → paise (integer). Throws AUError on bad input. */
  function fromRupees(x) {
    if (typeof x === 'number') {
      if (!Number.isFinite(x)) throw new AUError('Enter an amount in rupees, for example 20000.');
      x = x.toFixed(2);
    }
    const s = String(x == null ? '' : x).replace(/[,₹\s]/g, '').replace(/^Rs\.?/i, '');
    if (!/^-?\d+(\.\d{1,2})?$/.test(s)) throw new AUError('Enter an amount in rupees, for example 20000 or 20000.50.');
    const neg = s.startsWith('-');
    const [i, f = ''] = s.replace('-', '').split('.');
    const p = parseInt(i, 10) * 100 + parseInt((f + '00').slice(0, 2), 10);
    if (!isInt(p)) throw new AUError('That amount is too large.');
    return neg ? -p : p;
  }

  /** paise → "1,31,000" (paise shown only when not zero). opts.sym adds ₹, opts.sign keeps "−". */
  function format(p, opts) {
    const o = opts || {};
    if (p == null) return '—';
    if (!isInt(p)) throw new AUError('Money must be whole paise.');
    const neg = p < 0, a = Math.abs(p), r = Math.floor(a / 100), ps = a % 100;
    let s = String(r);
    if (s.length > 3) {
      const last3 = s.slice(-3), rest = s.slice(0, -3);
      s = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3;
    }
    if (ps) s += '.' + String(ps).padStart(2, '0');
    return (neg && o.sign !== false ? '−' : '') + (o.sym ? '₹' : '') + s;
  }

  const add = (...xs) => xs.reduce((s, x) => { if (!isInt(x)) throw new AUError('Money must be whole paise.'); return s + x; }, 0);
  const sum = arr => add(...arr);

  /** p × num / den, rounded half away from zero, integer only. */
  function mulDiv(p, num, den) {
    if (!isInt(p) || !isInt(num) || !isInt(den) || den === 0) throw new AUError('Bad money arithmetic.');
    const x = p * num, neg = (x < 0) !== (den < 0), ax = Math.abs(x), ad = Math.abs(den);
    const q = Math.floor((2 * ax + ad) / (2 * ad));
    return neg ? -q : q;
  }

  /** percentage of a, with up to 2 decimal places in the rate: pct(10000_00, 1250) = 12.50% of ₹10,000 */
  const pct = (p, rateTimes100) => mulDiv(p, rateTimes100, 10000);

  AU.money = {fromRupees, format, add, sum, mulDiv, pct, rs: fromRupees, isInt};
});
