/* Accounting Universe engine — Financial statements with adjustments (Class 11, Chapter 19). No DOM. Money in integer paise.
   AU.adj.solve({tb, adj})  tb: [{name, amt, cls, tb?}] — cls: os pur pret sales sret dexp iexp inc bd fa inv ca debtors cap drw pdd loan liab cstock
       (cstock = closing stock inside the TB: Balance Sheet only, purchases already adjusted).
     adj: [{t, …}] — t: cstock {amt} · out / pre {item, amt, note} · acc / adv {item, amt, note} · dep {item, rate, add: {amt, months}} or {item, amt}
       · intloan {item, rate, months} (interest due for the period; the TB's Interest on Loan is what was paid) · fbd {amt} · pdd {pct}
       · pdisc {pct} · fire {cost, claim} · own {amt} · samples {amt, as: 'Advertisement' | 'Staff Welfare' | 'Charity'}
       · intcap {pct, add: {amt, months}} or {amt} · intdrw {amt} or {pct, months} · mgr {pct, basis: 'before' | 'after'}.
     → Trading, P&L and Balance Sheet in the notes' three-column T-format (lines {p, amt, inner [{l, amt, a}], a}), GP, NP, the adjusting
       journal entries and, for every adjustment, the places it appears (the two-effect rule). Every line touched by adjustment i has a: i.
   AU.adj.fromBooks(books, name) a running business's trial balance in this shape (parties → Debtors / Creditors), and its closing stock. */
(function (root, factory) {
  const AU = root.AU || (root.AU = {});
  factory(AU);
  if (typeof module === 'object' && module.exports) module.exports = AU;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (AU) {
  'use strict';
  const M = () => AU.money;
  const pct = (v, p) => M().mulDiv(v, Math.round(p * 100), 10000);
  const DR = new Set(['os', 'pur', 'sret', 'dexp', 'iexp', 'bd', 'fa', 'inv', 'ca', 'debtors', 'drw', 'cstock']);
  const CR = new Set(['pret', 'sales', 'inc', 'cap', 'pdd', 'loan', 'liab']);
  const T = {cstock: 'Closing stock', out: 'Outstanding expense', pre: 'Prepaid expense', acc: 'Accrued income', adv: 'Income received in advance', dep: 'Depreciation',
    intloan: 'Interest on loan due', fbd: 'Further bad debts', pdd: 'Provision for doubtful debts', pdisc: 'Provision for discount on debtors', fire: 'Goods lost by fire',
    own: 'Goods taken for personal use', samples: 'Goods used in the business (samples / staff / charity)', intcap: 'Interest on capital', intdrw: 'Interest on drawings', mgr: "Manager's commission"};
  const f = v => M().format(v);

  function solve(spec) {
    const tb = spec.tb.map(r => Object.assign({}, r)), A = (spec.adj || []).map((a, i) => Object.assign({i}, a));
    tb.forEach(r => { if (!DR.has(r.cls) && !CR.has(r.cls)) throw new AU.AUError(`Unknown TB class: ${r.cls}`); if (!Number.isInteger(r.amt) || r.amt < 0) throw new AU.AUError(`Bad amount for ${r.name}`); });
    const tbDr = tb.filter(r => DR.has(r.cls)).reduce((t, r) => t + r.amt, 0), tbCr = tb.filter(r => CR.has(r.cls)).reduce((t, r) => t + r.amt, 0);
    if (spec.check !== false && tbDr !== tbCr) throw new AU.AUError(`The trial balance does not agree (${f(tbDr)} and ${f(tbCr)}).`);
    const get = (cls, nm) => tb.filter(x => x.cls === cls && (!nm || x.name === nm)), one = (cls, nm) => get(cls, nm).reduce((t, x) => t + x.amt, 0);
    const of = t => A.filter(a => a.t === t), first = t => A.find(a => a.t === t);
    const line = (p, amt, inner, a) => ({p, amt, inner: inner || [], a});
    const sum = L => L.reduce((t, l) => t + l.amt, 0);
    const WN = [], ENT = [], tdr = [], tcr = [], pdr = [], pcr = [];
    const entry = (a, lines, narration) => ENT.push({a: a.i, t: a.t, lines, narration});
    const findItem = (nm, cls) => tb.find(x => x.name === nm && (!cls || cls.includes(x.cls)));
    A.forEach(a => {   // every adjustment that names an item must find it
      if (['out', 'pre'].includes(a.t) && !findItem(a.item, ['dexp', 'iexp'])) throw new AU.AUError(`No expense called ${a.item} in the trial balance.`);
      if (['acc', 'adv'].includes(a.t) && !findItem(a.item, ['inc'])) throw new AU.AUError(`No income called ${a.item} in the trial balance.`);
      if (a.t === 'dep' && !findItem(a.item, ['fa'])) throw new AU.AUError(`No fixed asset called ${a.item} in the trial balance.`);
      if (a.t === 'intloan' && !findItem(a.item, ['loan'])) throw new AU.AUError(`No loan called ${a.item} in the trial balance.`);
      if (['cstock', 'pdd', 'pdisc', 'mgr', 'intcap'].includes(a.t) && of(a.t).length > 1) throw new AU.AUError(`Give ${T[a.t].toLowerCase()} only once.`);
    });

    /* ---- Trading A/c ---- */
    if (get('os').length) tdr.push(line('To Opening Stock', one('os')));
    const purRow = get('pur')[0];
    if (purRow) {
      let amt = purRow.amt; const inner = [];
      if (one('pret')) { inner.push({l: '', amt}, {l: 'Less: Purchases Return', amt: -one('pret')}); amt -= one('pret'); }
      const takes = A.filter(a => a.t === 'own' || a.t === 'samples');
      if (takes.length && inner.length) inner.push({l: '', amt, sub: true});
      takes.forEach(a => {
        if (!inner.length) inner.push({l: '', amt});
        inner.push({l: `Less: ${a.t === 'own' ? 'Goods for personal use' : a.as === 'Advertisement' || !a.as ? 'Free samples' : a.as === 'Staff Welfare' ? 'Goods for staff welfare' : 'Goods given to charity'}`, amt: -a.amt, a: a.i}); amt -= a.amt;
      });
      tdr.push(line(get('cstock').length ? 'To Adjusted Purchases' : 'To Purchases', amt, inner));
    }
    const outs = [], pres = [], accs = [], advs = [];
    const expLine = x => {
      let amt = x.amt; const inner = [];
      A.filter(a => a.item === x.name && (a.t === 'out' || a.t === 'pre')).forEach(a => {
        if (!inner.length) inner.push({l: '', amt});
        const o = a.t === 'out';
        inner.push({l: `${o ? 'Add: Outstanding' : 'Less: Prepaid'}${a.note ? ` (${a.note})` : ''}`, amt: o ? a.amt : -a.amt, a: a.i}); amt += o ? a.amt : -a.amt;
        (o ? outs : pres).push(line(o ? x.name : `Prepaid ${x.name}`, a.amt, [], a.i));
        entry(a, o ? [[`${x.name} A/c`, 'dr', a.amt], [`Outstanding ${x.name} A/c`, 'cr', a.amt]] : [[`Prepaid ${x.name} A/c`, 'dr', a.amt], [`${x.name} A/c`, 'cr', a.amt]],
          o ? `${x.name.toLowerCase()} due but not paid` : `${x.name.toLowerCase()} paid in advance`);
      });
      return line(`To ${x.name}`, amt, inner);
    };
    get('dexp').forEach(x => tdr.push(expLine(x)));
    const salesAmt = one('sales'), sret = one('sret');
    if (get('sales').length) tcr.push(line('By Sales', salesAmt - sret, sret ? [{l: '', amt: salesAmt}, {l: 'Less: Sales Return', amt: -sret}] : []));
    of('fire').forEach(a => {
      tcr.push(line('By Loss of Goods by Fire', a.cost, [], a.i));
      entry(a, [['Loss by Fire A/c', 'dr', a.cost], ['Trading A/c', 'cr', a.cost]], 'goods destroyed by fire, at cost');
      const loss = a.cost - (a.claim || 0);
      entry(a, [...(a.claim ? [['Insurance Claim A/c', 'dr', a.claim]] : []), ...(loss ? [['Profit and Loss A/c', 'dr', loss]] : []), ['Loss by Fire A/c', 'cr', a.cost]], a.claim ? `claim of ${f(a.claim)} admitted by the insurance company${loss ? ', the rest a loss' : ''}` : 'loss not covered by insurance');
    });
    const cs = first('cstock');
    if (cs) { tcr.push(line('By Closing Stock', cs.amt, [], cs.i)); entry(cs, [['Closing Stock A/c', 'dr', cs.amt], ['Trading A/c', 'cr', cs.amt]], 'closing stock brought into the books'); }
    const gp = sum(tcr) - sum(tdr);

    /* ---- Profit and Loss A/c ---- */
    if (gp >= 0) pcr.push(line('By Gross Profit b/d', gp)); else pdr.push(line('To Gross Loss b/d', -gp));
    get('iexp').forEach(x => pdr.push(expLine(x)));
    of('samples').forEach(a => {
      const as = a.as || 'Advertisement', ex = pdr.find(l => l.p === 'To ' + as);
      if (ex) { if (!ex.inner.length) ex.inner.push({l: '', amt: ex.amt}); ex.inner.push({l: `Add: ${as === 'Advertisement' ? 'Free Samples' : 'Goods'}`, amt: a.amt, a: a.i}); ex.amt += a.amt; }
      else pdr.push(line(`To ${as} (goods)`, a.amt, [], a.i));
      entry(a, [[`${as} A/c`, 'dr', a.amt], ['Purchases A/c', 'cr', a.amt]], as === 'Advertisement' ? 'goods distributed as free samples' : as === 'Staff Welfare' ? 'goods given to the staff' : 'goods given to charity');
    });
    const loanOut = {};
    of('intloan').forEach(a => {
      const loan = findItem(a.item, ['loan']), due = M().mulDiv(loan.amt, Math.round(a.rate * 100) * a.months, 10000 * 12), paid = one('iexp', 'Interest on Loan'), out = due - paid;
      if (out < 0) throw new AU.AUError('More interest has been paid than is due.');
      loanOut[a.item] = {amt: out, a: a.i};
      const ex = pdr.find(l => l.p === 'To Interest on Loan');
      if (ex) { ex.inner = out ? [{l: '', amt: paid}, {l: 'Add: Outstanding', amt: out, a: a.i}] : []; ex.amt = due; ex.a = out ? undefined : a.i; }
      else pdr.push(line('To Interest on Loan', due, [], a.i));
      WN.push(`Interest on ${a.item} = ${f(loan.amt)} × ${a.rate}% × ${a.months}/12 = ${f(due)}; paid ${f(paid)} → outstanding ${f(out)}`);
      if (out) entry(a, [['Interest on Loan A/c', 'dr', out], ['Outstanding Interest on Loan A/c', 'cr', out]], 'interest on loan due but not paid');
    });
    // bad debts and provisions: Bad debts (TB) + further + new provision − old provision
    const bdTB = one('bd'), fbdA = of('fbd'), fbd = fbdA.reduce((t, a) => t + a.amt, 0), oldP = one('pdd');
    let debt = one('debtors'); const debtI = [];
    if (fbd) { debtI.push({l: '', amt: debt}); fbdA.forEach(a => { debtI.push({l: 'Less: Further Bad Debts', amt: -a.amt, a: a.i}); entry(a, [['Bad Debts A/c', 'dr', a.amt], ['Debtors A/c', 'cr', a.amt]], 'further bad debts written off'); }); debt -= fbd; debtI.push({l: '', amt: debt, sub: true}); }
    const pddA = first('pdd'); let newP = 0, pddCharge = 0, pddExcess = null;
    if (pddA) { newP = pct(debt, pddA.pct); WN.push(`New provision for doubtful debts = ${pddA.pct}% × ${f(debt)} = ${f(newP)}`); }
    const fa = fbdA.length ? fbdA[0].i : undefined;
    if (bdTB || fbd || pddA || oldP) {
      pddCharge = bdTB + fbd + newP - oldP;
      if (pddCharge >= 0) {
        // the parts that are not nil: bad debts in the TB, further bad debts, the new provision — then less the old provision
        const parts = [];
        if (bdTB) parts.push({l: '', amt: bdTB});
        if (fbd) parts.push({l: parts.length ? 'Add: Further Bad Debts' : 'Further Bad Debts', amt: fbd, a: fa});
        if (newP) parts.push({l: parts.length ? `Add: New Provision (${pddA.pct}%)` : `New Provision (${pddA.pct}%)`, amt: newP, a: pddA.i});
        if (oldP) { if (parts.length > 1) parts.push({l: '', amt: bdTB + fbd + newP, sub: true}); parts.push({l: 'Less: Old Provision', amt: -oldP}); }
        if (parts.length === 1 && !oldP) {   // a single part: one plain line
          const x = parts[0]; pdr.push(line(!bdTB && !fbd ? 'To Provision for Doubtful Debts' : 'To Bad Debts', pddCharge, [], x.a));
        } else if (pddCharge || parts.length) pdr.push(line(!bdTB && !fbd ? 'To Provision for Doubtful Debts' : 'To Bad Debts', pddCharge, parts));
        if (oldP || pddA) WN.push(`Bad debts and provision charged = ${f(bdTB)} + ${f(fbd)} + ${f(newP)} − ${f(oldP)} = ${f(pddCharge)}`);
      } else {
        pddExcess = line('By Provision for Doubtful Debts (old)', -pddCharge, [{l: '', amt: oldP}, ...(bdTB ? [{l: 'Less: Bad Debts', amt: -bdTB}] : []), ...(fbd ? [{l: 'Less: Further Bad Debts', amt: -fbd, a: fa}] : []), ...(newP ? [{l: `Less: New Provision (${pddA.pct}%)`, amt: -newP, a: pddA ? pddA.i : undefined}] : [])]);
        WN.push(`Required ${f(bdTB + fbd + newP)} is less than the old provision ${f(oldP)} → the excess ${f(-pddCharge)} is credited to P&L`);
      }
      if (pddA) entry(pddA, pddCharge >= 0 ? [['Profit and Loss A/c', 'dr', pddCharge], ['Provision for Doubtful Debts A/c', 'cr', pddCharge]] : [['Provision for Doubtful Debts A/c', 'dr', -pddCharge], ['Profit and Loss A/c', 'cr', -pddCharge]],
        pddCharge >= 0 ? 'bad debts and the new provision charged, after using the old provision' : 'excess old provision written back');
    }
    if (newP) { if (!debtI.length) debtI.push({l: '', amt: debt}); debtI.push({l: 'Less: Provision for Doubtful Debts', amt: -newP, a: pddA.i}); debt -= newP; }
    const pdA = first('pdisc'); let pdisc = 0;
    if (pdA) {
      pdisc = pct(debt, pdA.pct); WN.push(`Provision for discount = ${pdA.pct}% × good debtors ${f(debt)} = ${f(pdisc)}`);
      pdr.push(line('To Provision for Discount on Debtors', pdisc, [], pdA.i));
      if (newP || fbd) debtI.push({l: '', amt: debt, sub: true}); else if (!debtI.length) debtI.push({l: '', amt: debt});
      debtI.push({l: 'Less: Provision for Discount', amt: -pdisc, a: pdA.i}); debt -= pdisc;
      entry(pdA, [['Profit and Loss A/c', 'dr', pdisc], ['Provision for Discount on Debtors A/c', 'cr', pdisc]], 'provision for discount on debtors created');
    }
    of('fire').forEach(a => { const loss = a.cost - (a.claim || 0); if (loss > 0) pdr.push(line('To Loss by Fire', loss, a.claim ? [{l: '', amt: a.cost}, {l: 'Less: Claim Admitted', amt: -a.claim, a: a.i}] : [], a.claim ? undefined : a.i));
      WN.push(`Loss by fire: cost ${f(a.cost)} credited to Trading; claim ${f(a.claim || 0)} is an asset; the uninsured ${f(loss)} goes to P&L`); });
    const depV = {}, deps = of('dep');
    deps.forEach(a => {
      const cost = findItem(a.item, ['fa']).amt; let d;
      if (a.amt != null) { d = a.amt; WN.push(`Depreciation on ${a.item} = ${f(d)}`); }
      else if (a.add) { d = pct(cost - a.add.amt, a.rate) + M().mulDiv(a.add.amt, Math.round(a.rate * 100) * a.add.months, 10000 * 12); WN.push(`Depreciation on ${a.item} = ${f(cost - a.add.amt)} × ${a.rate}% + ${f(a.add.amt)} × ${a.rate}% × ${a.add.months}/12 = ${f(d)}`); }
      else { d = pct(cost, a.rate); WN.push(`Depreciation on ${a.item} = ${f(cost)} × ${a.rate}% = ${f(d)}`); }
      if (d > cost) throw new AU.AUError(`Depreciation on ${a.item} is more than its value.`);
      depV[a.item] = {amt: d, a: a.i};
      entry(a, [['Depreciation A/c', 'dr', d], [`${a.item} A/c`, 'cr', d]], `depreciation charged on ${a.item.toLowerCase()}`);
    });
    if (deps.length) pdr.push(line('To Depreciation', deps.reduce((t, a) => t + depV[a.item].amt, 0), deps.length > 1 ? deps.map(a => ({l: a.item, amt: depV[a.item].amt, a: a.i, list: true})) : [], deps.length === 1 ? deps[0].i : undefined));
    const cap0 = one('cap'), drw = one('drw');
    const ic = first('intcap'); let icAmt = 0;
    if (ic) {
      icAmt = ic.amt != null ? ic.amt : pct(cap0, ic.pct) + (ic.add ? M().mulDiv(ic.add.amt, Math.round(ic.pct * 100) * ic.add.months, 10000 * 12) : 0);
      pdr.push(line('To Interest on Capital', icAmt, [], ic.i));
      WN.push(ic.amt != null ? `Interest on capital ${f(icAmt)}` : `Interest on capital = ${f(cap0)} × ${ic.pct}%${ic.add ? ` + ${f(ic.add.amt)} × ${ic.pct}% × ${ic.add.months}/12` : ''} = ${f(icAmt)}`);
      entry(ic, [['Interest on Capital A/c', 'dr', icAmt], ['Capital A/c', 'cr', icAmt]], 'interest allowed on capital');
    }
    /* incomes */
    get('inc').forEach(x => {
      let amt = x.amt; const inner = [];
      A.filter(a => a.item === x.name && (a.t === 'acc' || a.t === 'adv')).forEach(a => {
        if (!inner.length) inner.push({l: '', amt});
        const ac = a.t === 'acc';
        inner.push({l: ac ? 'Add: Accrued' : 'Less: Received in Advance', amt: ac ? a.amt : -a.amt, a: a.i}); amt += ac ? a.amt : -a.amt;
        (ac ? accs : advs).push(line(ac ? `Accrued ${x.name}` : `${x.name} in Advance`, a.amt, [], a.i));
        entry(a, ac ? [[`Accrued ${x.name} A/c`, 'dr', a.amt], [`${x.name} A/c`, 'cr', a.amt]] : [[`${x.name} A/c`, 'dr', a.amt], [`${x.name} in Advance A/c`, 'cr', a.amt]],
          ac ? `${x.name.toLowerCase()} earned but not received` : `${x.name.toLowerCase()} received for the next year`);
      });
      if (amt < 0) throw new AU.AUError(`${x.name} cannot go below zero.`);
      pcr.push(line(`By ${x.name}`, amt, inner));
    });
    const idw = first('intdrw'); let idwAmt = 0;
    if (idw) {
      idwAmt = idw.amt != null ? idw.amt : M().mulDiv(drw, Math.round(idw.pct * 100) * (idw.months || 6), 10000 * 12);
      pcr.push(line('By Interest on Drawings', idwAmt, [], idw.i));
      if (idw.amt == null) WN.push(`Interest on drawings = ${f(drw)} × ${idw.pct}% × ${idw.months || 6}/12 = ${f(idwAmt)}`);
      entry(idw, [['Drawings A/c', 'dr', idwAmt], ['Interest on Drawings A/c', 'cr', idwAmt]], 'interest charged on drawings');
    }
    if (pddExcess) pcr.push(pddExcess);
    /* manager's commission: last, on the net profit after every other adjustment */
    const npBefore = sum(pcr) - sum(pdr), mg = first('mgr'); let mgA = 0;
    if (mg) {
      if (npBefore <= 0) throw new AU.AUError("There is no profit for the manager's commission.");
      mgA = mg.basis === 'after' ? M().mulDiv(npBefore, Math.round(mg.pct * 100), Math.round((100 + mg.pct) * 100)) : pct(npBefore, mg.pct);
      pdr.push(line("To Manager's Commission", mgA, [], mg.i));
      WN.push(`Manager's commission = ${f(npBefore)} × ${mg.pct}/${mg.basis === 'after' ? 100 + mg.pct : 100} = ${f(mgA)} (on net profit ${mg.basis} charging it)`);
      entry(mg, [["Manager's Commission A/c", 'dr', mgA], ["Outstanding Manager's Commission A/c", 'cr', mgA]], "manager's commission due");
    }
    const np = npBefore - mgA;
    of('own').forEach(a => entry(a, [['Drawings A/c', 'dr', a.amt], ['Purchases A/c', 'cr', a.amt]], 'goods taken by the proprietor for personal use'));
    ENT.sort((x, y) => x.a - y.a);

    /* ---- Balance Sheet ---- */
    const ownG = of('own').reduce((t, a) => t + a.amt, 0), ownI = of('own').length ? of('own')[0].i : undefined, drwTot = drw + ownG;
    const capI = [{l: '', amt: cap0}];
    if (icAmt) capI.push({l: 'Add: Interest on Capital', amt: icAmt, a: ic.i});
    capI.push({l: np >= 0 ? 'Add: Net Profit' : 'Less: Net Loss', amt: np});
    if (drwTot || idwAmt) {
      capI.push({l: '', amt: cap0 + icAmt + np, sub: true});
      if (drwTot) capI.push({l: `Less: Drawings${ownG && drw ? ` (${f(drw)} + ${f(ownG)})` : ''}`, amt: -drwTot, a: ownG ? ownI : undefined});
      if (idwAmt) capI.push({l: 'Less: Interest on Drawings', amt: -idwAmt, a: idw.i});
    }
    const capClose = cap0 + icAmt + np - drwTot - idwAmt;
    const liab = [line('Capital', capClose, capI)];
    get('loan').forEach(x => { const o = loanOut[x.name]; liab.push(line(x.name, x.amt + (o ? o.amt : 0), o && o.amt ? [{l: '', amt: x.amt}, {l: 'Add: Interest Outstanding', amt: o.amt, a: o.a}] : [])); });
    get('liab').forEach(x => liab.push(line(x.name, x.amt)));
    outs.sort((x, y) => x.a - y.a);
    if (outs.length > 1) liab.push(line('Outstanding Expenses', sum(outs), outs.map(l => ({l: l.p, amt: l.amt, a: l.a, list: true}))));
    else if (outs.length) liab.push(line(`Outstanding ${outs[0].p}`, outs[0].amt, [], outs[0].a));
    advs.forEach(l => liab.push(l));
    if (mg) liab.push(line("Manager's Commission Outstanding", mgA, [], mg.i));
    const assets = [];
    get('fa').forEach(x => { const d = depV[x.name]; assets.push(line(x.name, x.amt - (d ? d.amt : 0), d ? [{l: '', amt: x.amt}, {l: 'Less: Depreciation', amt: -d.amt, a: d.a}] : [])); });
    get('inv').forEach(x => assets.push(line(x.name, x.amt)));
    if (cs) assets.push(line('Closing Stock', cs.amt, [], cs.i)); else if (get('cstock').length) assets.push(line('Closing Stock', one('cstock')));
    if (get('debtors').length) assets.push(line('Debtors', debt, debtI.length ? debtI : []));
    pres.forEach(l => assets.push(l)); accs.forEach(l => assets.push(l));
    of('fire').forEach(a => { if (a.claim) assets.push(line('Insurance Claim Receivable', a.claim, [], a.i)); });
    get('ca').forEach(x => assets.push(line(x.name, x.amt)));
    const bsL = sum(liab), bsA = sum(assets);
    if (bsL !== bsA) throw new AU.AUError(`The Balance Sheet does not tally (${f(bsL)} and ${f(bsA)}).`);
    // where each adjustment shows: the two-effect rule
    const places = [];
    const scan = (sec, L) => L.forEach(l => { if (l.a != null) places.push({a: l.a, sec, p: l.p}); l.inner.forEach(x => { if (x.a != null) places.push({a: x.a, sec, p: `${l.p} — ${x.l}`}); }); });
    scan('Trading A/c (Dr.)', tdr); scan('Trading A/c (Cr.)', tcr); scan('P&L A/c (Dr.)', pdr); scan('P&L A/c (Cr.)', pcr); scan('Balance Sheet — Liabilities', liab); scan('Balance Sheet — Assets', assets);
    const effects = A.map(a => ({a: a.i, t: a.t, title: T[a.t], places: places.filter(p => p.a === a.i)}));
    return {trading: {dr: tdr, cr: tcr}, pl: {dr: pdr, cr: pcr}, bs: {liab, assets}, gp, np, npBefore, mgr: mgA, capClose, bsTotal: bsL, debtors: debt, newP, pddCharge, pdisc,
      icAmt, idwAmt, depV, loanOut: Object.values(loanOut).reduce((t, o) => t + o.amt, 0), pddExcess: pddCharge < 0 ? -pddCharge : 0, wn: WN, entries: ENT, effects, tbTotal: tbDr, tradingTotal: Math.max(sum(tdr) + Math.max(gp, 0), sum(tcr) + Math.max(-gp, 0)), plTotal: Math.max(sum(pdr) + Math.max(np, 0), sum(pcr) + Math.max(-np, 0))};
  }

  /** a running business's books → a trial balance in solve()'s shape, parties grouped as Debtors and Creditors */
  function fromBooks(books) {
    const AC = AU.accounts, rows = [], deb = {amt: 0, n: 0}, cred = {amt: 0, n: 0};
    if (books.opts && books.opts.openingStock) rows.push({name: 'Opening Stock', amt: books.opts.openingStock, cls: 'os'});
    books.tb.rows.forEach(r => {
      const a = AC.get(r.acc), bal = r.dr - r.cr, name = r.name.replace(/ A\/c$/, '');
      const push = cls => rows.push({name, amt: Math.abs(bal), cls, key: r.acc});
      if (a.type === 'party') { if (bal > 0) { deb.amt += bal; deb.n++; } else { cred.amt -= bal; cred.n++; } return; }
      if (a.role === 'purchases') return push('pur');
      if (a.role === 'purchasesReturn') return push('pret');
      if (a.role === 'sales') return push('sales');
      if (a.role === 'salesReturn') return push('sret');
      if (r.acc === 'badDebts') return push('bd');
      if (a.type === 'expense') return push(a.direct ? 'dexp' : 'iexp');
      if (a.type === 'revenue') return push('inc');
      if (a.type === 'capital') return push('cap');
      if (a.type === 'drawings') return push('drw');
      if (a.group === 'noncurrent') return push('fa');
      if (a.group === 'loan') return push('loan');
      if (a.type === 'asset') return push(bal >= 0 ? 'ca' : 'liab');
      if (a.type === 'liability') return push('liab');
      throw new AU.AUError(`The ${name} account cannot go into the final accounts yet — clear it first.`);
    });
    if (deb.amt) rows.push({name: 'Debtors', amt: deb.amt, cls: 'debtors'});
    if (cred.amt) rows.push({name: 'Creditors', amt: cred.amt, cls: 'liab'});
    const ORDER = ['os', 'pur', 'sret', 'dexp', 'iexp', 'bd', 'fa', 'inv', 'debtors', 'ca', 'drw', 'cap', 'sales', 'pret', 'inc', 'loan', 'liab'];
    rows.sort((x, y) => ORDER.indexOf(x.cls) - ORDER.indexOf(y.cls));
    const st = books.stock;
    return {tb: rows, closingStock: st && st.value != null ? st.value : null, stockText: st ? st.text || st.reason : ''};
  }

  /** a pack problem (rupees) → its solution (paise) */
  function solveCase(c) {
    const rs = v => (v == null ? v : M().rs(v));
    const adj = c.adj.map(a => Object.assign({}, a, {amt: rs(a.amt), cost: rs(a.cost), claim: rs(a.claim), add: a.add ? Object.assign({}, a.add, {amt: rs(a.add.amt)}) : undefined}));
    return solve({tb: c.tb.map(r => Object.assign({}, r, {amt: rs(r.amt)})), adj});
  }

  AU.adj = {solve, fromBooks, solveCase, TYPES: T};
});
