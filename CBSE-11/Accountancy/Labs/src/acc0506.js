/* ================= Chapters 5–6 · Accounting Equation & Rules of Debit and Credit ================= */
const EFFECT = e => Object.entries(e).filter(([, v]) => v).map(([k, v]) => `${EQCOLS.find(c => c[0] === k)[1]} ${v > 0 ? '+' : M}${fmt(Math.abs(v), 0)}`).join('; ');
const viaCol = v => v === 'bank' ? 'bank' : 'cash';
/* ---------- transaction types for the equation playground ---------- */
const OPS = {
  start:{l:'Started business with cash', p:[['a', 'Amount', 300000]], f:({a}) => ({cash:a, capital:a}), t:({a}) => `Commenced business with cash ${INR(a)}`},
  startMixed:{l:'Started business with cash, goods and machinery', p:[['cash', 'Cash', 200000], ['stock', 'Goods', 80000], ['machinery', 'Machinery', 120000]], f:p => ({cash:p.cash, stock:p.stock, machinery:p.machinery, capital:p.cash + p.stock + p.machinery}), t:p => `Started business with cash ${INR(p.cash)}, goods ${INR(p.stock)} and machinery ${INR(p.machinery)}`},
  addCapital:{l:'Owner introduced additional capital (cash)', p:[['a', 'Amount', 25000]], f:({a}) => ({cash:a, capital:a}), t:({a}) => `Introduced additional capital ${INR(a)} in cash`},
  deposit:{l:'Deposited cash into bank', p:[['a', 'Amount', 150000]], f:({a}) => ({cash:-a, bank:a}), t:({a}) => `Opened a bank account by depositing ${INR(a)}`},
  withdrawBank:{l:'Withdrew cash from bank for office use', p:[['a', 'Amount', 10000]], f:({a}) => ({cash:a, bank:-a}), t:({a}) => `Withdrew ${INR(a)} from bank for office use`},
  buyGoods:{l:'Purchased goods (part cash, balance on credit)', p:[['total', 'Total goods', 100000], ['cash', 'Paid in cash', 40000]], f:({total, cash}) => ({cash:-Math.min(cash, total), stock:total, creditors:total - Math.min(cash, total)}), t:({total, cash}) => cash >= total ? `Purchased goods for cash ${INR(total)}` : cash <= 0 ? `Purchased goods on credit ${INR(total)}` : `Purchased goods for ${INR(total)}: ${INR(cash)} paid in cash, balance on credit`},
  buyAsset:{l:'Bought furniture / machinery', p:[['asset', 'Asset', [['furniture', 'Furniture'], ['machinery', 'Machinery']]], ['a', 'Amount', 25000], ['via', 'Paid', [['cash', 'in cash'], ['bank', 'by cheque'], ['credit', 'on credit']]]], f:({asset, a, via}) => ({[asset]:a, [via === 'credit' ? 'creditors' : viaCol(via)]:via === 'credit' ? a : -a}), t:({asset, a, via}) => `Bought ${asset} for ${INR(a)} ${via === 'credit' ? 'on credit' : via === 'bank' ? 'by cheque' : 'in cash'}`},
  sell:{l:'Sold goods (cost → selling price)', p:[['cost', 'Cost of goods', 30000], ['sp', 'Selling price', 42000], ['via', 'Received', [['credit', 'on credit'], ['cash', 'in cash'], ['bank', 'by cheque']]]], f:({cost, sp, via}) => ({stock:-cost, [via === 'credit' ? 'debtors' : viaCol(via)]:sp, capital:sp - cost}), t:({cost, sp, via}) => `Sold goods costing ${INR(cost)} for ${INR(sp)} ${via === 'credit' ? 'on credit' : via === 'bank' ? 'by cheque' : 'for cash'} (${sp >= cost ? 'profit' : 'loss'} ${INR(Math.abs(sp - cost))})`},
  expense:{l:'Paid an expense', p:[['a', 'Amount', 6000], ['via', 'Paid', [['cash', 'in cash'], ['bank', 'by cheque']]]], f:({a, via}) => ({[viaCol(via)]:-a, capital:-a}), t:({a, via}) => `Paid expenses (rent/salary) ${INR(a)} ${via === 'bank' ? 'by cheque' : 'in cash'}`},
  expOut:{l:'Expense outstanding (due, not paid)', p:[['a', 'Amount', 4000]], f:({a}) => ({os:a, capital:-a}), t:({a}) => `Salary ${INR(a)} is outstanding (due but not paid)`},
  payOut:{l:'Paid an outstanding expense', p:[['a', 'Amount', 4000]], f:({a}) => ({cash:-a, os:-a}), t:({a}) => `Paid the outstanding expense ${INR(a)}`},
  prepaid:{l:'Paid an expense partly in advance (prepaid)', p:[['paid', 'Paid', 3600], ['next', 'Of which for next period', 1200], ['via', 'Paid', [['bank', 'by cheque'], ['cash', 'in cash']]]], f:({paid, next, via}) => ({[viaCol(via)]:-paid, prepaid:next, capital:-(paid - next)}), t:({paid, next, via}) => `Paid insurance premium ${INR(paid)} ${via === 'bank' ? 'by cheque' : 'in cash'}, of which ${INR(next)} relates to the next period`},
  recvDebtor:{l:'Received from a debtor (full amount)', p:[['a', 'Amount', 30000], ['via', 'Received', [['bank', 'by cheque (banked)'], ['cash', 'in cash']]]], f:({a, via}) => ({debtors:-a, [viaCol(via)]:a}), t:({a, via}) => `Received ${INR(a)} from a debtor ${via === 'bank' ? 'by cheque, deposited in bank' : 'in cash'}`},
  settleDebtor:{l:'Debtor paid less in full settlement', p:[['owed', 'Amount due', 60000], ['recv', 'Received', 58800]], f:({owed, recv}) => ({debtors:-owed, cash:recv, capital:-(owed - recv)}), t:({owed, recv}) => `A debtor paid ${INR(recv)} in full settlement of ${INR(owed)} (discount allowed ${INR(owed - recv)})`},
  payCreditor:{l:'Paid a creditor (full amount)', p:[['a', 'Amount', 40000], ['via', 'Paid', [['bank', 'by cheque'], ['cash', 'in cash']]]], f:({a, via}) => ({creditors:-a, [viaCol(via)]:-a}), t:({a, via}) => `Paid ${INR(a)} to a creditor ${via === 'bank' ? 'by cheque' : 'in cash'}`},
  settleCreditor:{l:'Paid a creditor less in full settlement', p:[['owed', 'Amount due', 60000], ['paid', 'Paid', 59000]], f:({owed, paid}) => ({creditors:-owed, cash:-paid, capital:owed - paid}), t:({owed, paid}) => `Paid a creditor ${INR(paid)} in full settlement of ${INR(owed)} (discount received ${INR(owed - paid)})`},
  income:{l:'Received an income (commission / interest)', p:[['a', 'Amount', 1500]], f:({a}) => ({cash:a, capital:a}), t:({a}) => `Received commission ${INR(a)} in cash`},
  advIncome:{l:'Income received partly in advance', p:[['recv', 'Received', 12000], ['next', 'Of which for next period', 3000]], f:({recv, next}) => ({cash:recv, adv:next, capital:recv - next}), t:({recv, next}) => `Received rent ${INR(recv)}, of which ${INR(next)} is for the next month`},
  loan:{l:'Took a loan from the bank', p:[['a', 'Amount', 100000]], f:({a}) => ({cash:a, loan:a}), t:({a}) => `Took a loan of ${INR(a)} from the bank (received in cash)`},
  repayLoan:{l:'Repaid loan instalment with outstanding interest', p:[['loan', 'Loan repaid', 20000], ['int', 'Outstanding interest paid', 1000]], f:({loan, int}) => ({cash:-(loan + int), loan:-loan, os:-int}), t:({loan, int}) => `Paid loan instalment ${INR(loan)} along with outstanding interest ${INR(int)}`},
  drawCash:{l:'Withdrew cash for personal use', p:[['a', 'Amount', 5000]], f:({a}) => ({cash:-a, capital:-a}), t:({a}) => `Withdrew cash ${INR(a)} for personal use`},
  drawGoods:{l:'Took goods for personal use (at cost)', p:[['a', 'Cost', 2000]], f:({a}) => ({stock:-a, capital:-a}), t:({a}) => `Took goods costing ${INR(a)} for personal use`},
  depreciation:{l:'Charged depreciation', p:[['asset', 'Asset', [['machinery', 'Machinery'], ['furniture', 'Furniture']]], ['a', 'Amount', 2000]], f:({asset, a}) => ({[asset]:-a, capital:-a}), t:({asset, a}) => `Charged depreciation ${INR(a)} on ${asset}`},
  samples:{l:'Goods given as free samples / lost by fire', p:[['a', 'Cost', 3000]], f:({a}) => ({stock:-a, capital:-a}), t:({a}) => `Distributed goods costing ${INR(a)} as free samples`},
  sellAsset:{l:'Sold an asset (book value → price)', p:[['asset', 'Asset', [['machinery', 'Machinery'], ['furniture', 'Furniture']]], ['bv', 'Book value', 15000], ['sp', 'Sold for (cash)', 13000]], f:({asset, bv, sp}) => ({[asset]:-bv, cash:sp, capital:sp - bv}), t:({asset, bv, sp}) => `Sold ${asset} of book value ${INR(bv)} for ${INR(sp)} cash (${sp >= bv ? 'gain' : 'loss'} ${INR(Math.abs(sp - bv))})`},
};
const mk = (op, p) => ({op, p});
const RAVI = [mk('start', {a:300000}), mk('deposit', {a:150000}), mk('buyGoods', {total:100000, cash:40000}), mk('buyAsset', {asset:'furniture', a:25000, via:'bank'}), mk('sell', {cost:30000, sp:42000, via:'credit'}), mk('sell', {cost:20000, sp:25000, via:'cash'}), mk('sell', {cost:8000, sp:6500, via:'cash'}),
  mk('expense', {a:6000, via:'cash'}), mk('expOut', {a:4000}), mk('prepaid', {paid:3600, next:1200, via:'bank'}), mk('recvDebtor', {a:30000, via:'bank'}), mk('payCreditor', {a:40000, via:'bank'}), mk('drawCash', {a:5000}), mk('drawGoods', {a:2000}), mk('income', {a:1500})];
const MEENA = [mk('startMixed', {cash:200000, stock:80000, machinery:120000}), mk('loan', {a:100000}), mk('buyGoods', {total:60000, cash:0}), mk('sell', {cost:50000, sp:60000, via:'credit'}), mk('sell', {cost:28800, sp:36000, via:'cash'}), mk('settleDebtor', {owed:60000, recv:58800}), mk('settleCreditor', {owed:60000, paid:59000}),
  mk('advIncome', {recv:12000, next:3000}), mk('expOut', {a:1000}), mk('depreciation', {asset:'machinery', a:2000}), mk('samples', {a:3000}), mk('addCapital', {a:25000}), mk('repayLoan', {loan:20000, int:1000}), mk('sellAsset', {asset:'machinery', bv:15000, sp:13000})];
const RAVI_TXT = ['Commenced business with cash ₹3,00,000', 'Opened a bank account by depositing ₹1,50,000', 'Purchased goods for ₹1,00,000: ₹40,000 paid in cash, balance on credit from Mohan', 'Bought furniture for ₹25,000 by cheque', 'Sold goods costing ₹30,000 to Sita for ₹42,000 on credit', 'Sold goods costing ₹20,000 at a profit of 25% on cost for cash', 'Sold goods costing ₹8,000 for ₹6,500 in cash', 'Paid rent ₹6,000 in cash', 'Salary for the month ₹4,000 is outstanding', 'Paid insurance premium ₹3,600 by cheque, of which ₹1,200 relates to the next period', 'Received a cheque of ₹30,000 from Sita and deposited it in bank', 'Paid ₹40,000 to Mohan by cheque', 'Withdrew cash ₹5,000 for personal use', 'Took goods costing ₹2,000 for personal use', 'Received commission ₹1,500 in cash'];
const MEENA_TXT = ['Started business with cash ₹2,00,000, goods ₹80,000 and machinery ₹1,20,000', 'Took a loan of ₹1,00,000 from the bank (received in cash)', 'Purchased goods from Arun on credit ₹60,000', 'Sold goods costing ₹50,000 to Bharat at a profit of 20% on cost, on credit', 'Sold goods for cash ₹36,000 at a profit of 20% on sale', 'Bharat paid ₹58,800 in full settlement of his account', 'Paid Arun ₹59,000 in full settlement', 'Received rent ₹12,000, of which ₹3,000 is for the next month', 'Interest on loan ₹1,000 due but not paid', 'Charged depreciation ₹2,000 on machinery', 'Distributed goods costing ₹3,000 as free samples', 'Introduced additional capital ₹25,000 in cash', 'Paid loan instalment ₹20,000 along with outstanding interest ₹1,000', 'Sold machinery of book value ₹15,000 for ₹13,000 cash'];
const RAVI_WN = {6:'Sale price = 20,000 × 125/100 = ₹25,000; profit ₹5,000.', 7:'Loss = 8,000 − 6,500 = ₹1,500 → capital ↓.', 10:'Expense for the period = 3,600 − 1,200 = ₹2,400 (capital ↓); prepaid ₹1,200 is an asset.', 14:'Goods drawn at cost.'};
const MEENA_WN = {4:'SP = 50,000 × 120/100 = ₹60,000; profit ₹10,000.', 5:'Profit 20% on sale = 36,000 × 20/100 = ₹7,200; cost = ₹28,800.', 6:'Discount allowed = 60,000 − 58,800 = ₹1,200 (capital ↓).', 7:'Discount received = 60,000 − 59,000 = ₹1,000 (capital ↑).', 8:'Rent earned ₹9,000 → capital ↑; ₹3,000 advance = liability.', 14:'Loss on sale ₹2,000 → capital ↓.'};
const eqSteps = (list, txts) => list.map((x, i) => ({txt:(txts && txts[i]) || OPS[x.op].t(x.p), eff:OPS[x.op].f(x.p)}));
const PRESETS = {ravi:{name:'Ravi Traders (Illustration 1, 15 transactions)', list:RAVI, txt:RAVI_TXT, wn:RAVI_WN, owner:'Ravi', date:'30th April, 2026', open:300000, draw:7000, add:0}, meena:{name:'Meena (Illustration 2, 14 transactions)', list:MEENA, txt:MEENA_TXT, wn:MEENA_WN, owner:'Meena', date:'31st May, 2026', open:400000, draw:0, add:25000}};
function bsFromBal(bal, P){
  const L = EQCOLS.filter(c => c[2] === 'L' && bal[c[0]]).map(c => [c[1], bal[c[0]]]); const A = EQCOLS.filter(c => c[2] === 'A' && bal[c[0]]).map(c => [c[1], bal[c[0]]]);
  const np = bal.capital - P.open - P.add + P.draw;
  L.push(['Capital (opening)', P.open, '', 1]); if (P.add) L.push(['Add: Additional capital', P.add, '', 1]); L.push([`${np >= 0 ? 'Add: Net profit' : 'Less: Net loss'}`, Math.abs(np), '', 1]); if (P.draw) L.push(['Less: Drawings', P.draw, '', 1]); L.push(['Closing capital', bal.capital]);
  return tacc(`Balance Sheet of ${P.owner} as at ${P.date}`, L, A, {cols:['Liabilities', 'Assets']});
}

/* ---------- equation playground state ---------- */
let EQ = {preset:'ravi', shown:0, custom:[]};
const RL = LAB.render, AL = LAB.after;
RL.start = () => `
 <section class="panel"><div class="eyebrow">Chapters 5–6 · Unit 2 Accounting Process (44 marks)</div>
  <h2>Every transaction keeps A = L + C level — and that is where debit and credit come from</h2>
  <p class="big-idea"><b>The big idea:</b> whatever the business <b>owns</b> (assets) was paid for either by the <b>owner</b> (capital) or by <b>outsiders</b> (liabilities). So Assets = Liabilities + Capital, always. Every transaction changes at least two things by equal amounts (dual aspect). Debit = left side of an account, Credit = right side; which side an increase goes to depends only on the <b>type</b> of account: <b>DEAD CLIC</b>.</p>
  <div class="map">
   <button class="mapcard" data-go="eq"><span class="q">Equation playground</span><span class="t">Step through the two book illustrations transaction by transaction, or build your own. Watch the scale stay level.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="effect"><span class="q">Which effect?</span><span class="t">24 transactions → pick the effect pattern. Score and streak.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="classify"><span class="q">Account classifier</span><span class="t">30 accounts: modern type and traditional type, with the reason.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="rules"><span class="q">Dr/Cr machine</span><span class="t">Analyse any transaction under both approaches; DEAD CLIC; rapid Debit-or-Credit drill.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="tacc"><span class="q">T-account poster</span><span class="t">Post Harsh's cash transactions to the right side, then balance the account.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX.length} questions with step-by-step reveal + random problems.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>How to practise</h3><ol class="steps"><li>Equation playground: predict the two (or three) columns that change <b>before</b> pressing "Next transaction".</li><li>Do "Which effect?" until you get a streak of 10.</li><li>Classifier: aim for all correct, then read why Bank, Capital and Outstanding items are <b>personal</b>.</li><li>Worked examples: type the answer, press Check, reveal one step at a time only when stuck. Dr/Cr answers look like <code>Cash Dr, Capital Cr</code>; classification like <code>Liability; Personal</code>.</li><li>Quiz: 9+/10 means exam-ready.</li></ol></section>`;

RL.eq = () => `
 <section class="panel"><h2>Equation playground</h2>
  <p class="big-idea"><b>Big idea:</b> write three blocks — Assets = Liabilities + Capital — name the columns, and after each transaction write a <b>New equation</b> row. Capital changes only through capital introduced, drawings, incomes/gains and expenses/losses. Goods always move at <b>cost</b>; the profit or loss goes to capital.</p>
  <div class="actions"><span class="lbl">Load:</span><button class="btn small ${EQ.preset === 'ravi' ? 'sel' : ''}" data-pre="ravi">Illustration 1 · Ravi (15)</button><button class="btn small ${EQ.preset === 'meena' ? 'sel' : ''}" data-pre="meena">Illustration 2 · Meena (14)</button><button class="btn small ${EQ.preset === 'custom' ? 'sel' : ''}" data-pre="custom">Build your own</button></div>
  <div id="eqCtl"></div><div id="eqOut"></div></section>`;
AL.eq = () => {
  const draw = () => {
    const P = PRESETS[EQ.preset]; const steps = P ? eqSteps(P.list, P.txt) : eqSteps(EQ.custom);
    const n = P ? Math.min(EQ.shown, steps.length) : steps.length, rows = eqRun(steps.slice(0, n)), bal = rows.length ? rows[rows.length - 1].bal : eqZero();
    let ctl = '';
    if (P){ const next = steps[n]; ctl = `<div class="actions"><button class="btn primary" id="eqNext" ${n >= steps.length ? 'disabled' : ''}>Next transaction →</button><button class="btn small" id="eqPrev" ${n === 0 ? 'disabled' : ''}>← Undo</button><button class="btn small" id="eqAll">Show all</button><button class="btn small" id="eqReset">Reset</button><span class="note">${n}/${steps.length} shown</span></div>
      ${next ? `<div class="tip" style="margin-top:8px"><b>Transaction ${n + 1}:</b> ${next.txt}<br><span class="note">Predict first: which columns change, and in which direction? Then press Next.</span></div>` : `<div class="tip" style="margin-top:8px"><b>All ${steps.length} transactions done.</b> Net profit = Closing capital − Opening capital − Additional capital + Drawings = ${fmt(bal.capital, 0)} − ${fmt(P.open, 0)}${P.add ? ' − ' + fmt(P.add, 0) : ''}${P.draw ? ' + ' + fmt(P.draw, 0) : ''} = <b>${INR(bal.capital - P.open - P.add + P.draw)}</b>. <button class="btn small" id="eqBS">Show the Balance Sheet</button></div>`}`; }
    else {
      const opts = Object.entries(OPS).map(([k, o]) => `<option value="${k}" ${EQ.op === k ? 'selected' : ''}>${o.l}</option>`).join(''); const op = OPS[EQ.op || (EQ.op = 'start')];
      ctl = `<div class="ctrl"><label>Transaction <select id="eqOp">${opts}</select></label>${op.p.map(([k, l, d]) => Array.isArray(d) ? `<label>${l} <select class="eqP" data-k="${k}">${d.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>` : `<label>${l} ₹<input type="number" class="eqP" data-k="${k}" value="${d}" min="0" step="100"></label>`).join('')}<button class="btn primary small" id="eqAdd">Add</button><button class="btn small" id="eqUndo" ${steps.length ? '' : 'disabled'}>Undo last</button><button class="btn small" id="eqClr">Clear</button></div>`;
    }
    $('#eqCtl').innerHTML = ctl;
    const wn = P && rows.length && P.wn[rows.length] ? `<p class="note"><b>Working note (${rows.length}):</b> ${P.wn[rows.length]}</p>` : '';
    $('#eqOut').innerHTML = (rows.length ? eqScale(bal) : '') + wn + eqTable(rows) + (rows.length ? `<p class="note">Latest effect: <b>${EFFECT(rows[rows.length - 1].eff)}</b></p>` : '<p class="note">Press "Next transaction" (or add one) to begin.</p>') + '<div id="eqBSout"></div>';
    if (P){ $('#eqNext').onclick = () => { EQ.shown = n + 1; draw(); }; $('#eqPrev').onclick = () => { EQ.shown = Math.max(0, n - 1); draw(); }; $('#eqAll').onclick = () => { EQ.shown = steps.length; draw(); }; $('#eqReset').onclick = () => { EQ.shown = 0; draw(); };
      const bs = $('#eqBS'); if (bs) bs.onclick = () => { $('#eqBSout').innerHTML = bsFromBal(bal, P); bs.disabled = true; }; }
    else { $('#eqOp').onchange = e => { EQ.op = e.target.value; draw(); };
      $('#eqAdd').onclick = () => { const p = {}; $$('.eqP').forEach(x => p[x.dataset.k] = x.type === 'number' ? Math.max(0, +x.value || 0) : x.value); EQ.custom.push(mk(EQ.op, p)); draw(); };
      $('#eqUndo').onclick = () => { EQ.custom.pop(); draw(); }; $('#eqClr').onclick = () => { EQ.custom = []; draw(); }; }
  };
  $$('[data-pre]').forEach(b => b.onclick = () => { EQ.preset = b.dataset.pre; EQ.shown = 0; $$('[data-pre]').forEach(x => x.classList.toggle('sel', x === b)); draw(); }); draw();
};

/* ---------- "Which effect?" trainer ---------- */
const EFFOPTS = ['Asset ↑ and Capital ↑', 'Asset ↑ and Liability ↑', 'One asset ↑, another asset ↓', 'Asset ↓ and Liability ↓', 'Asset ↓ and Capital ↓', 'Liability ↑ and Capital ↓', 'One liability ↑, another liability ↓', 'Liability ↓ and Capital ↑', 'Assets ↑ (net) and Capital ↑ — sale at a profit'];
const EFFITEMS = [
 ['Commenced business with cash ₹2,00,000.', 0, 'Cash (asset) comes in and the owner\'s claim (capital) is created.'],
 ['Purchased furniture on credit from Modern Furnishers ₹30,000.', 1, 'Furniture ↑, Creditors ↑. Buying an asset is not an expense, so capital is untouched.'],
 ['Deposited cash ₹50,000 into bank.', 2, 'Cash ↓, Bank ↑: total assets unchanged.'],
 ['Paid ₹20,000 to a creditor.', 3, 'Cash ↓, Creditors ↓. No gain, no loss — capital unchanged.'],
 ['Paid salary ₹8,000 in cash.', 4, 'An expense reduces capital; cash goes out.'],
 ['Rent for the month ₹5,000 is due but not paid.', 5, 'Expense (capital ↓) without paying → a liability, Outstanding Rent, ↑.'],
 ['Accepted a bill of exchange drawn by a creditor.', 6, 'Creditors ↓ and Bills Payable ↑: one liability replaced by another.'],
 ['A creditor allowed ₹500 discount while settling his account.', 7, 'Discount received is a gain → capital ↑; the liability falls by the discount.'],
 ['Sold goods costing ₹10,000 for ₹13,000 cash.', 8, 'Stock ↓ 10,000 (cost), Cash ↑ 13,000 (sale price): net assets ↑ 3,000 = profit → capital ↑ 3,000.'],
 ['Withdrew goods costing ₹2,000 for personal use.', 4, 'Drawings: Stock ↓ at cost, Capital ↓.'],
 ['Took a loan of ₹50,000 from the bank.', 1, 'Cash/Bank ↑, Bank Loan (liability) ↑.'],
 ['Received ₹9,000 from a debtor.', 2, 'Cash ↑, Debtors ↓: assets just change form.'],
 ['Goods costing ₹4,000 destroyed by fire (uninsured).', 4, 'A loss reduces capital; stock ↓.'],
 ['Received commission ₹1,500 in cash.', 0, 'Income increases capital; cash ↑.'],
 ['Owner introduced further capital ₹30,000.', 0, 'Cash ↑, Capital ↑.'],
 ['Paid last month\'s outstanding salary ₹4,000.', 3, 'Cash ↓, Outstanding Salary (liability) ↓. Capital was already reduced when the salary became due — never reduce it twice.'],
 ['Charged depreciation ₹2,000 on machinery.', 4, 'Depreciation is an expense: Machinery ↓, Capital ↓.'],
 ['Repaid bank loan ₹20,000.', 3, 'Cash ↓, Loan ↓.'],
 ['A creditor agreed to convert his dues into a long-term loan.', 6, 'Creditors ↓, Loan ↑: both liabilities.'],
 ['Bought machinery for cash ₹40,000.', 2, 'Machinery ↑, Cash ↓.'],
 ['Sold goods costing ₹8,000 for ₹6,500 on credit.', 4, 'Stock ↓ 8,000, Debtors ↑ 6,500: net assets ↓ 1,500 = loss → capital ↓ 1,500.'],
 ['Interest on loan ₹1,000 is due but unpaid.', 5, 'Expense → capital ↓; Outstanding Interest (liability) ↑.'],
 ['Purchased goods for cash ₹15,000.', 2, 'Cash ↓, Stock ↑. Purchases increase stock in equation questions — they are not deducted from capital.'],
 ['Sold old furniture of book value ₹5,000 for ₹5,000 cash.', 2, 'An asset exchanged at book value: Furniture ↓, Cash ↑, no profit or loss.'],
];
RL.effect = () => `<section class="panel"><h2>Which effect? — 24 transactions</h2><p class="lede">Pick the pattern. The nine patterns cover every equation question in the paper; the explanation appears after each answer.</p><div id="effD"></div></section>
 <section class="panel"><h3>The nine patterns</h3>${table(['#', 'Effect', 'Typical transaction'], [[1, 'Asset ↑, Capital ↑', 'Capital introduced; income received in cash'], [2, 'Asset ↑, Liability ↑', 'Goods/asset bought on credit; loan taken'], [3, 'Asset ↑, Asset ↓', 'Cash deposited into bank; asset bought for cash; cash received from debtor'], [4, 'Asset ↓, Liability ↓', 'Creditor paid; loan repaid; outstanding expense paid'], [5, 'Asset ↓, Capital ↓', 'Expense paid; drawings; loss by fire; depreciation'], [6, 'Liability ↑, Capital ↓', 'Expense outstanding'], [7, 'Liability ↑, Liability ↓', 'Bill payable accepted for a creditor'], [8, 'Liability ↓, Capital ↑', 'Discount received from a creditor'], [9, 'Assets ↑ net, Capital ↑', 'Goods sold at a profit (stock ↓ cost, cash/debtors ↑ sale price)']], {txt:true})}</section>`;
AL.effect = () => mkDrill('effD', EFFITEMS, EFFOPTS);

/* ---------- account classifier ---------- */
const CLS = [['Cash'], ['Bank', 'Bank (SBI) A/c'], ['Capital'], ['Drawings'], ['Furniture'], ['Machinery'], ['Goodwill'], ['Patents'], ['Debtors', 'Debtor — Rohit'], ['Creditors', 'Creditor — Gupta & Co.'], ['Bank Loan', 'Loan from HDFC Bank'], ['Outstanding Salary'], ['Prepaid Insurance'], ['Accrued Interest'], ['Rent Received in Advance'], ['Salary', 'Salary / Wages'], ['Commission Received'], ['Interest Received'], ['Discount Allowed'], ['Discount Received'], ['Bad Debts'], ['Depreciation'], ['Loss by Fire'], ['Purchases'], ['Sales'], ['Stock', 'Stock / Building / Land'], ['Investments'], ['Bank Overdraft'], ['Trademark'], ['Advance from Customer']];
let CLSORD = CLS.map((_, i) => i), CLSANS = {};
RL.classify = () => `
 <section class="panel"><h2>Account classifier — both approaches</h2>
  <p class="big-idea"><b>Modern (accounting-equation) approach:</b> five types — Asset, Liability, Capital, Revenue/Gain, Expense/Loss. <b>Traditional approach:</b> three — Personal (natural, artificial, representative), Real (tangible, intangible), Nominal (expenses, losses, incomes, gains). Pick both for every account; the card turns green when both are right.</p>
  <div class="actions"><span class="badge ok" id="clsScore"></span><button class="btn small" id="clsShuffle">Shuffle &amp; reset</button><button class="btn small" id="clsShow">Show all answers</button></div>
  <div class="grid3" id="clsGrid"></div></section>
 <section class="panel"><h3>Classification traps</h3><ul class="clean">
  <li><b>Bank A/c</b> is <b>personal (artificial)</b> under the traditional approach — the bank is a legal person. Modern: asset.</li>
  <li><b>Capital</b> and <b>Drawings</b> are personal accounts of the owner, not nominal.</li>
  <li><b>Outstanding / prepaid / accrued / received-in-advance</b> items are <b>representative personal</b> accounts (they stand for the people to be paid or who owe us). The related expense/income itself is nominal.</li>
  <li><b>Goods</b> account is real; split into Purchases, Sales, Purchases Return and Sales Return. Some books call Purchases/Sales nominal — the Dr/Cr result is identical (Purchases Dr, Sales Cr).</li>
  <li><b>Bad debts, discount allowed, depreciation, loss by fire</b> = nominal (losses/expenses). <b>Goodwill, patents, trademarks</b> = real (intangible).</li></ul></section>`;
AL.classify = () => {
  const MO = [['A', 'Asset'], ['L', 'Liability'], ['C', 'Capital'], ['R', 'Revenue / Gain'], ['E', 'Expense / Loss']], TO = [['personal', 'Personal'], ['real', 'Real'], ['nominal', 'Nominal']];
  const draw = () => {
    $('#clsGrid').innerHTML = CLSORD.map(i => { const [n, label] = CLS[i], a = accFind(n), u = CLSANS[i] || {}, done = u.m && u.t, ok = done && u.m === mainType(a.m) && u.t === a.t;
      return `<div class="ccard ${done ? (ok ? 'good' : 'bad') : ''}" data-i="${i}"><div class="nm">${label || n}</div>
       <div class="row"><span class="lbl">Modern</span>${MO.map(([k, l]) => `<button class="opt ${u.m === k ? 'sel' : ''}" data-m="${k}">${l}</button>`).join('')}</div>
       <div class="row"><span class="lbl">Trad.</span>${TO.map(([k, l]) => `<button class="opt ${u.t === k ? 'sel' : ''}" data-t="${k}">${l}</button>`).join('')}</div>
       ${done || u.show ? `<div class="why">${ok ? '✓ ' : u.show ? '' : '✗ '}<b>${MTYPE[a.m]}</b> · <b>${TTYPE[a.t]}${a.ts ? ' (' + TSUB[a.ts] + ')' : ''}</b>${a.note ? ' — ' + a.note : ''}</div>` : ''}</div>`; }).join('');
    const done = CLSORD.filter(i => CLSANS[i] && CLSANS[i].m && CLSANS[i].t), right = done.filter(i => { const a = accFind(CLS[i][0]); return CLSANS[i].m === mainType(a.m) && CLSANS[i].t === a.t; });
    $('#clsScore').textContent = `${right.length} correct of ${done.length} answered (${CLS.length} accounts)`;
  };
  $('#clsGrid').onclick = e => { const b = e.target.closest('.opt'); if (!b) return; const i = +b.closest('.ccard').dataset.i; CLSANS[i] = CLSANS[i] || {}; if (CLSANS[i].m && CLSANS[i].t) return; if (b.dataset.m) CLSANS[i].m = b.dataset.m; if (b.dataset.t) CLSANS[i].t = b.dataset.t; draw(); };
  $('#clsShuffle').onclick = () => { CLSORD = shuffle(CLSORD); CLSANS = {}; draw(); }; $('#clsShow').onclick = () => { CLSORD.forEach(i => { CLSANS[i] = CLSANS[i] || {}; CLSANS[i].show = true; }); draw(); }; draw();
};

/* ---------- Dr/Cr machine ---------- */
const P_ = (n, role) => ({n, m:role === 'debtor' ? 'A' : 'L', t:'personal', ts:/ltd|co\.|bank|&/i.test(n) ? 'artificial' : 'natural', syn:[], note:''});
const A_ = n => accFind(n);
const ln = (acc, inc, amt) => ({acc, inc, amt});
const TXNS = [
 {txt:'Started business with cash ₹1,00,000', l:[ln(A_('Cash'), true, 100000), ln(A_('Capital'), true, 100000)], nar:'Being business commenced with cash'},
 {txt:'Bought goods on credit from Ravi ₹30,000', l:[ln(A_('Purchases'), true, 30000), ln(P_('Ravi', 'creditor'), true, 30000)], nar:'Being goods purchased on credit'},
 {txt:'Sold goods to Neha on credit ₹20,000', l:[ln(P_('Neha', 'debtor'), true, 20000), ln(A_('Sales'), true, 20000)], nar:'Being goods sold on credit'},
 {txt:'Paid rent ₹5,000', l:[ln(A_('Rent'), true, 5000), ln(A_('Cash'), false, 5000)], nar:'Being rent paid'},
 {txt:'Received commission ₹2,000', l:[ln(A_('Cash'), true, 2000), ln(A_('Commission Received'), true, 2000)], nar:'Being commission received'},
 {txt:'Deposited cash into bank ₹10,000', l:[ln(A_('Bank'), true, 10000), ln(A_('Cash'), false, 10000)], nar:'Being cash deposited into bank'},
 {txt:'Withdrew cash for personal use ₹3,000', l:[ln(A_('Drawings'), true, 3000), ln(A_('Cash'), false, 3000)], nar:'Being cash withdrawn for personal use'},
 {txt:'Paid Ravi ₹29,500 in full settlement of ₹30,000', l:[ln(P_('Ravi', 'creditor'), false, 30000), ln(A_('Cash'), false, 29500), ln(A_('Discount Received'), true, 500)], nar:'Being Ravi paid in full settlement, discount received ₹500'},
 {txt:'Salary outstanding ₹4,000', l:[ln(A_('Salary'), true, 4000), ln(A_('Outstanding Salary'), true, 4000)], nar:'Being salary due but not paid'},
 {txt:'Machinery bought from Kapoor & Co. on credit ₹60,000', l:[ln(A_('Machinery'), true, 60000), ln(P_('Kapoor & Co.', 'creditor'), true, 60000)], nar:'Being machinery purchased on credit'},
 {txt:'Loan ₹50,000 from HDFC Bank credited to bank account', l:[ln(A_('Bank'), true, 50000), ln(A_('Bank Loan'), true, 50000)], nar:'Being loan taken from HDFC Bank'},
 {txt:'Goods costing ₹6,000 destroyed by fire', l:[ln(A_('Loss by Fire'), true, 6000), ln(A_('Purchases'), false, 6000)], nar:'Being goods destroyed by fire'},
 {txt:'Riya bought sewing machines from Usha Ltd. on credit ₹60,000', l:[ln(A_('Machinery'), true, 60000), ln(P_('Usha Ltd.', 'creditor'), true, 60000)], nar:'Being sewing machines bought on credit'},
 {txt:'Riya paid ₹25,000 to Usha Ltd. by cheque', l:[ln(P_('Usha Ltd.', 'creditor'), false, 25000), ln(A_('Bank'), false, 25000)], nar:'Being payment to Usha Ltd. by cheque'},
 {txt:'Electricity bill ₹3,200 is unpaid', l:[ln(A_('Electricity'), true, 3200), ln(A_('Outstanding Electricity'), true, 3200)], nar:'Being electricity bill due but unpaid'},
 {txt:'Received ₹8,000 from a customer as advance for a bridal order', l:[ln(A_('Cash'), true, 8000), ln(A_('Advance from Customer'), true, 8000)], nar:'Being advance received from a customer'},
 {txt:'Trademark registered for ₹15,000, paid by cheque', l:[ln(A_('Trademark'), true, 15000), ln(A_('Bank'), false, 15000)], nar:'Being trademark registration fee paid'},
 {txt:'Tanvi paid shop rent ₹12,000 through Google Pay from the business bank account', l:[ln(A_('Rent'), true, 12000), ln(A_('Bank'), false, 12000)], nar:'Being rent paid through bank'},
];
const modernWhy = (a, inc) => `${MTYPE[a.m]} ${inc ? '↑' : '↓'} → <b>${drcrModern(a.m, inc)}</b>`;
const tradWhy = (a, inc) => `${TTYPE[a.t]}${a.ts ? ' (' + TSUB[a.ts] + ')' : ''}, ${tradRule(a, inc).toLowerCase()} → <b>${drcrModern(a.m, inc)}</b>`;
let TXI = 0;
RL.rules = () => `
 <section class="panel"><h2>Dr/Cr machine — one transaction, both approaches</h2>
  <p class="big-idea"><b>Three steps:</b> (1) name the accounts affected, (2) classify each (modern: A/L/C/R/E; traditional: personal/real/nominal), (3) decide increase or decrease → the table or the golden rule gives Dr/Cr. Both approaches must agree.</p>
  <div class="ctrl"><label class="wide-sel">Transaction <select id="txSel">${TXNS.map((t, i) => `<option value="${i}" ${i === TXI ? 'selected' : ''}>${i + 1}. ${t.txt}</option>`).join('')}</select></label><button class="btn small" data-reveal="next">Reveal next cell</button><button class="btn small" data-reveal="all">Reveal all</button></div>
  <div id="txOut"></div></section>
 <section class="panel"><h2>DEAD CLIC — click a type</h2>
  <div class="dead"><div class="d"><h3>D E A D</h3><p class="note">Debit the increase in …</p><ul><li data-dc="E"><b>E</b>xpenses &amp; losses</li><li data-dc="A"><b>A</b>ssets</li><li data-dc="D"><b>D</b>rawings</li></ul></div><div class="c"><h3>C L I C</h3><p class="note">Credit the increase in …</p><ul><li data-dc="L"><b>L</b>iabilities</li><li data-dc="I"><b>I</b>ncome &amp; gains</li><li data-dc="C"><b>C</b>apital</li></ul></div></div>
  <p class="note" id="dcNote">A <b>decrease</b> always goes to the opposite side. Click any line to see examples.</p></section>
 <section class="panel"><h2>Debit or Credit? — rapid drill (20)</h2><p class="lede">An account goes up or down. Which side? Explanation from both approaches after each.</p><div id="dcD"></div></section>
 <section class="panel"><h3>Golden rules (traditional)</h3>${table(['Type', 'Accounts', 'Rule'], [['Personal', 'natural persons (Ram), artificial (firms, banks, companies), representative (outstanding, prepaid, accrued, advance)', '<b>Debit the receiver, credit the giver</b>'], ['Real', 'tangible (cash, goods, furniture, building) and intangible (goodwill, patents) assets', '<b>Debit what comes in, credit what goes out</b>'], ['Nominal', 'expenses, losses, incomes, gains', '<b>Debit all expenses and losses, credit all incomes and gains</b>']], {txt:true})}</section>`;
AL.rules = () => {
  const draw = () => { const T = TXNS[TXI];
    $('#txOut').innerHTML = `<div class="tablewrap"><table class="rev"><thead><tr><th class="txt">Account</th><th class="txt">Modern: type → change → Dr/Cr</th><th class="txt">Traditional: type → rule → Dr/Cr</th><th>Amount (₹)</th></tr></thead><tbody>${T.l.map(x => `<tr><td class="txt hid">${x.acc.n}</td><td class="txt hid">${modernWhy(x.acc, x.inc)}</td><td class="txt hid">${tradWhy(x.acc, x.inc)}</td><td class="hid">${fmt(x.amt, 0)}</td></tr>`).join('')}</tbody></table></div>
     <details class="calc" style="margin-top:10px"><summary>Preview: the journal entry (Chapter 8)</summary>${jt([{date:'2026', dr:T.l.filter(x => drcrModern(x.acc.m, x.inc) === 'Dr').map(x => [x.acc.t === 'personal' && !accFind(x.acc.n) ? x.acc.n : x.acc.n + ' A/c', x.amt]), cr:T.l.filter(x => drcrModern(x.acc.m, x.inc) === 'Cr').map(x => [x.acc.t === 'personal' && !accFind(x.acc.n) ? x.acc.n : x.acc.n + ' A/c', x.amt]), nar:T.nar}])}</details>`; };
  $('#txSel').onchange = e => { TXI = +e.target.value; draw(); }; draw();
  const DCX = {E:'Rent, salary, wages, depreciation, bad debts, loss by fire, discount allowed, purchases — an increase is <b>debited</b>; a decrease (e.g. purchases return) is credited.', A:'Cash, bank, stock, debtors, furniture, machinery, goodwill, prepaid expenses, accrued income — an increase is <b>debited</b>; a decrease (cash paid, asset sold) is credited.', D:'Drawings reduce capital, so an increase in drawings is <b>debited</b>.', L:'Creditors, loans, bank overdraft, outstanding expenses, income received in advance — an increase is <b>credited</b>; a decrease (creditor paid) is debited.', I:'Sales, commission/interest/rent received, discount received — an increase is <b>credited</b>; a decrease (sales return) is debited.', C:'Capital introduced, profit — an increase is <b>credited</b>; a decrease is debited.'};
  $$('[data-dc]').forEach(li => li.onclick = () => { $$('[data-dc]').forEach(x => x.classList.toggle('hit', x === li)); $('#dcNote').innerHTML = DCX[li.dataset.dc]; });
  const pool = shuffle(ACC.filter(a => !['Purchases Return', 'Sales Return'].includes(a.n))).slice(0, 20).map(a => { const inc = Math.random() < 0.6; return [`<b>${a.n}</b> ${inc ? 'increases' : 'decreases'}`, drcrModern(a.m, inc) === 'Dr' ? 0 : 1, `Modern: ${modernWhy(a, inc)}. Traditional: ${tradWhy(a, inc)}.`]; });
  mkDrill('dcD', pool, ['Debit', 'Credit']);
};

/* ---------- T-account poster ---------- */
const TPOST = {
 cash:{title:'Cash Account (Harsh)', items:[['Started business with cash ₹1,00,000', 'L', 'To Capital A/c', 100000, '(1)'], ['Bought goods on credit from Ravi ₹30,000', 'N'], ['Sold goods to Neha on credit ₹20,000', 'N'], ['Paid rent ₹5,000', 'R', 'By Rent A/c', 5000, '(4)'], ['Received commission ₹2,000', 'L', 'To Commission A/c', 2000, '(5)'], ['Deposited cash into bank ₹10,000', 'R', 'By Bank A/c', 10000, '(6)'], ['Withdrew cash for personal use ₹3,000', 'R', 'By Drawings A/c', 3000, '(7)'], ['Paid Ravi ₹29,500 in full settlement of ₹30,000', 'R', 'By Ravi', 29500, '(8)'], ['Salary outstanding ₹4,000', 'N'], ['Machinery bought from Kapoor & Co. on credit ₹60,000', 'N'], ['Loan ₹50,000 from HDFC Bank credited to bank account', 'N'], ['Goods costing ₹6,000 destroyed by fire', 'N']],
  why:{L:'Cash comes in (asset ↑ → debit side). In the Cash A/c the debit side is written "To <the other account>".', R:'Cash goes out (asset ↓ → credit side), written "By <the other account>".', N:'No cash moves in this transaction — it is a credit transaction, a bank transaction, or an adjustment. Nothing is posted to the Cash A/c.'}},
 usha:{title:'Usha Ltd. (Riya Boutique)', items:[['Bought sewing machines from Usha Ltd. on credit ₹60,000', 'R', 'By Machinery A/c', 60000, 'June'], ['Paid ₹25,000 to Usha Ltd. by cheque', 'L', 'To Bank A/c', 25000, 'June'], ['Electricity bill ₹3,200 unpaid', 'N'], ['Received ₹8,000 advance from a customer', 'N'], ['Trademark registered, ₹15,000 paid by cheque', 'N']],
  why:{L:'Usha Ltd. (a creditor, liability) decreases when we pay → debit side: "To Bank A/c".', R:'Usha Ltd. is the giver of the machines; liability ↑ → credit side: "By Machinery A/c".', N:'Usha Ltd. is not involved — nothing is posted to this account.'}}};
let TP = {key:'cash', i:0, posted:[], right:0, balanced:false};
RL.tacc = () => `
 <section class="panel"><h2>T-account poster</h2>
  <p class="big-idea"><b>Big idea:</b> an account is a T. Debit = left, credit = right. In an asset account receipts (increases) sit on the debit side and payments on the credit side; in a liability account it is the reverse. To balance: total the bigger side, write the difference as <b>Balance c/d</b> on the smaller side, then bring it down as <b>Balance b/d</b> on the opposite side.</p>
  <div class="actions"><span class="lbl">Account:</span><button class="btn small ${TP.key === 'cash' ? 'sel' : ''}" data-tp="cash">Cash A/c — Harsh's 12 transactions</button><button class="btn small ${TP.key === 'usha' ? 'sel' : ''}" data-tp="usha">Usha Ltd. — Riya's 5 transactions</button></div>
  <div id="tpQ"></div><div id="tpOut"></div></section>`;
AL.tacc = () => {
  const draw = () => { const D = TPOST[TP.key], it = D.items[TP.i], left = TP.posted.filter(p => p[1] === 'L').map(p => [p[2], p[3], p[4]]), right = TP.posted.filter(p => p[1] === 'R').map(p => [p[2], p[3], p[4]]);
    $('#tpQ').innerHTML = it ? `<div class="actions"><span class="badge">${TP.i + 1} / ${D.items.length}</span><span class="badge ok">Correct: ${TP.right}</span></div><p style="font-size:17px"><b>Transaction ${TP.i + 1}:</b> ${it[0]}</p><p class="note">Where does it go in the <b>${D.title}</b>?</p><div class="actions"><button class="btn po" data-s="L">Debit side (To …)</button><button class="btn po" data-s="R">Credit side (By …)</button><button class="btn po" data-s="N">Not in this account</button></div><div id="tpWhy"></div>`
      : `<div class="tip"><b>All posted — ${TP.right}/${D.items.length} right.</b> Now balance the account: total the bigger side, put the difference as Balance c/d on the smaller side, bring it down. <button class="btn primary small" id="tpBal" ${TP.balanced ? 'disabled' : ''}>Balance the account</button> <button class="btn small" id="tpAgain">Start again</button></div>`;
    $('#tpOut').innerHTML = tacc(D.title, left, right, {bal:TP.balanced, total:TP.balanced}) + (TP.balanced ? `<p class="tip" style="margin-top:8px">${TP.key === 'cash' ? 'Cash (an asset) shows a <b>debit balance</b> of ₹54,500: receipts ₹1,02,000 − payments ₹47,500. The balance is brought down on the debit side.' : 'Usha Ltd. (a creditor) shows a <b>credit balance</b> of ₹35,000 = 60,000 − 25,000: we still owe this amount. It is brought down on the credit side.'}</p>` : '');
    $$('.po', $('#tpQ')).forEach(b => b.onclick = () => { if ($('#tpWhy').innerHTML) return; const s = b.dataset.s, ok = s === it[1]; if (ok){ TP.right++; b.classList.add('sel'); } else { b.classList.add('bad'); $(`.po[data-s="${it[1]}"]`).classList.add('sel'); }
      if (it[1] !== 'N') TP.posted.push(it); $('#tpWhy').innerHTML = `<div class="${ok ? 'tip' : 'trap'}" style="margin-top:8px"><b>${ok ? 'Right.' : 'Not quite.'}</b> ${D.why[it[1]]}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="tpNext">Next</button></div>`; $('#tpNext').onclick = () => { TP.i++; draw(); };
      $('#tpOut').innerHTML = tacc(D.title, TP.posted.filter(p => p[1] === 'L').map(p => [p[2], p[3], p[4]]), TP.posted.filter(p => p[1] === 'R').map(p => [p[2], p[3], p[4]]), {total:false}); });
    const bal = $('#tpBal'); if (bal) bal.onclick = () => { TP.balanced = true; draw(); }; const ag = $('#tpAgain'); if (ag) ag.onclick = () => { TP = {key:TP.key, i:0, posted:[], right:0, balanced:false}; draw(); }; };
  $$('[data-tp]').forEach(b => b.onclick = () => { TP = {key:b.dataset.tp, i:0, posted:[], right:0, balanced:false}; $$('[data-tp]').forEach(x => x.classList.toggle('sel', x === b)); draw(); }); draw();
};

/* ---------- worked-example templates ---------- */
const T = {
  custom(o){ return o; },
  eqCapital({P}){ const steps = eqSteps(P.list, P.txt), rows = eqRun(steps), bal = rows[rows.length - 1].bal;
    return {given:[`${steps.length} transactions of ${P.owner}`, `Opening capital ${INR(P.open)}`], find:'Capital at the end (closing capital)', unit:'₹', ph:'e.g. 297600',
      steps:rows.map(r => `<b>${r.i}.</b> ${r.txt} → ${EFFECT(r.eff)}${P.wn[r.i] ? ` <span class="note">(${P.wn[r.i]})</span>` : ''} — capital now ${INR(r.bal.capital)}`).concat([`Check: Assets ${INR(eqSum(bal, 'A'))} = Liabilities ${INR(eqSum(bal, 'L'))} + Capital ${INR(bal.capital)} ✔`, `Answer: closing capital = <b>${INR(bal.capital)}</b>`]), ans:bal.capital, ansText:INR(bal.capital), check:chkMoney(bal.capital)}; },
  eqAssets({P}){ const rows = eqRun(eqSteps(P.list, P.txt)), bal = rows[rows.length - 1].bal, A = EQCOLS.filter(c => c[2] === 'A' && bal[c[0]]), L = EQCOLS.filter(c => c[2] === 'L' && bal[c[0]]), ta = eqSum(bal, 'A');
    return {given:[`${rows.length} transactions of ${P.owner} (run them in the Equation playground)`], find:'Total of the Balance Sheet (total assets)', unit:'₹', ph:'e.g. 321600',
      steps:[`Final balances of the assets: ${A.map(c => `${c[1]} ${fmt(bal[c[0]], 0)}`).join(' + ')}`, `Total assets = <b>${INR(ta)}</b>`, `Liabilities: ${L.map(c => `${c[1]} ${fmt(bal[c[0]], 0)}`).join(' + ') || 'nil'} = ${INR(eqSum(bal, 'L'))}; Capital ${INR(bal.capital)}; L + C = ${INR(eqSum(bal, 'L') + bal.capital)} ✔`, `Balance Sheet:${bsFromBal(bal, P)}`, `Answer: Balance Sheet total = <b>${INR(ta)}</b>`], ans:ta, ansText:INR(ta), check:chkMoney(ta)}; },
  profitList({who, inc, exp, cc, oc, add, dr}){ const ti = inc.reduce((s, x) => s + x[1], 0), te = exp.reduce((s, x) => s + x[1], 0), np = ti - te;
    return {given:['Incomes/gains and expenses/losses from the equation'], find:`Net profit of ${who}`, unit:'₹',
      steps:[`Incomes and gains: ${inc.map(x => `${x[0]} ${fmt(x[1], 0)}`).join(' + ')} = ${INR(ti)}`, `Expenses and losses: ${exp.map(x => `${x[0]} ${fmt(x[1], 0)}`).join(' + ')} = ${INR(te)}`, `Net profit = ${INR(ti)} − ${INR(te)} = <b>${INR(np)}</b>`, `Cross-check from capitals: Closing ${fmt(cc, 0)} − Opening ${fmt(oc, 0)}${add ? ` − Additional ${fmt(add, 0)}` : ''}${dr ? ` + Drawings ${fmt(dr, 0)}` : ''} = ${INR(cc - oc - add + dr)} ✔`, `Answer: net profit = <b>${INR(np)}</b>`], ans:np, ansText:INR(np), check:chkMoney(np)}; },
  missing({A, L, C, parts}){ const find = A == null ? 'A' : L == null ? 'L' : 'C'; const ans = find === 'A' ? L + C : find === 'L' ? A - C : A - L; const nm = {A:'Assets', L:'Liabilities', C:'Capital'};
    const given = Object.entries({A, L, C}).filter(([k, v]) => v != null).map(([k, v]) => `${nm[k]} ${INR(v)}`).concat(parts || []);
    return {given, find:nm[find], unit:'₹', steps:[`Form of the equation to use: <b>${find === 'A' ? 'A = L + C' : find === 'L' ? 'L = A − C' : 'C = A − L'}</b>`, ...(parts ? [parts.join('; ')] : []), `${nm[find]} = ${find === 'A' ? `${fmt(L, 0)} + ${fmt(C, 0)}` : find === 'L' ? `${fmt(A, 0)} − ${fmt(C, 0)}` : `${fmt(A, 0)} − ${fmt(L, 0)}`} = <b>${INR(ans)}</b>`, `Answer: ${nm[find]} = <b>${INR(ans)}</b>`], ans, ansText:INR(ans), check:chkMoney(ans)}; },
  profit({oc, add = 0, dr = 0, cc, A, L}){ const steps = []; if (cc == null){ cc = A - L; steps.push(`Closing capital = Assets − Liabilities = ${fmt(A, 0)} − ${fmt(L, 0)} = ${INR(cc)}`); } const p = cc - oc - add + dr;
    steps.push('Profit = Closing capital − Opening capital − Additional capital + Drawings', `= ${fmt(cc, 0)} − ${fmt(oc, 0)} − ${fmt(add, 0)} + ${fmt(dr, 0)} = <b>${INR(p)}</b>`, `Answer: ${p >= 0 ? 'profit' : 'loss'} = <b>${INR(Math.abs(p))}</b>`);
    return {given:[`Opening capital ${INR(oc)}`, add ? `Additional capital ${INR(add)}` : 'No additional capital', dr ? `Drawings ${INR(dr)}` : 'No drawings', A != null ? `Closing assets ${INR(A)}, liabilities ${INR(L)}` : `Closing capital ${INR(cc)}`], find:'Profit (or loss) for the year', unit:'₹', steps, ans:p, ansText:INR(p), check:chkMoney(p)}; },
  closingAssets({A0, L0, profit, dr, add, L1}){ const oc = A0 - L0, cc = oc + add + profit - dr, A1 = L1 + cc;
    return {given:[`Opening assets ${INR(A0)}, liabilities ${INR(L0)}`, `Profit ${INR(profit)}, drawings ${INR(dr)}, additional capital ${INR(add)}`, `Closing liabilities ${INR(L1)}`], find:'Closing assets', unit:'₹',
      steps:[`Opening capital = ${fmt(A0, 0)} − ${fmt(L0, 0)} = ${INR(oc)}`, `Closing capital = ${fmt(oc, 0)} + ${fmt(add, 0)} + ${fmt(profit, 0)} − ${fmt(dr, 0)} = ${INR(cc)}`, `Closing assets = L + C = ${fmt(L1, 0)} + ${fmt(cc, 0)} = <b>${INR(A1)}</b>`, `Answer: <b>${INR(A1)}</b>`], ans:A1, ansText:INR(A1), check:chkMoney(A1)}; },
  sale({cost, sp, via = 'cash', ask = 'capital'}){ const p = sp - cost, col = via === 'credit' ? 'Debtors' : 'Cash';
    const steps = [`Stock ↓ by the <b>cost</b> ${INR(cost)}; ${col} ↑ by the <b>sale price</b> ${INR(sp)}`, `Net change in assets = ${fmt(sp, 0)} − ${fmt(cost, 0)} = ${p >= 0 ? '+' : M}${fmt(Math.abs(p), 0)} = ${p >= 0 ? 'profit' : 'loss'}`, `Capital ${p >= 0 ? '↑' : '↓'} by <b>${INR(Math.abs(p))}</b>`];
    if (ask === 'assets') steps.push(`Answer: total assets increase by <b>${INR(p)}</b>`); else steps.push(`Answer: capital changes by <b>${p >= 0 ? '+' : M}${INR(Math.abs(p))}</b>`);
    return {given:[`Goods costing ${INR(cost)} sold for ${INR(sp)} ${via === 'credit' ? 'on credit' : 'for cash'}`], find:ask === 'assets' ? 'Change in total assets' : 'Change in capital (+ or −)', unit:'₹', ph:'e.g. 2000 or -1500', steps, ans:p, ansText:(p >= 0 ? '+' : M) + INR(Math.abs(p)), check:chkMoney(p)}; },
  saleCost({sp, pct, on}){ const profit = on === 'sale' ? sp * pct / 100 : sp * pct / (100 + pct), cost = sp - profit;
    return {given:[`Sale price ${INR(sp)}`, `Profit ${pct}% on ${on}`], find:'Cost of goods sold', unit:'₹', steps:on === 'sale' ? [`Profit is ${pct}% of the <b>sale price</b>: ${fmt(sp, 0)} × ${pct}/100 = ${INR(profit)}`, `Cost = SP − profit = ${fmt(sp, 0)} − ${fmt(profit, 0)} = <b>${INR(cost)}</b>`, `Answer: cost = <b>${INR(cost)}</b>`] : [`Profit is ${pct}% of the <b>cost</b>: SP = Cost × ${100 + pct}/100`, `Cost = ${fmt(sp, 0)} × 100/${100 + pct} = <b>${INR(cost)}</b>`, `Answer: cost = <b>${INR(cost)}</b> (profit ${INR(profit)})`], ans:cost, ansText:INR(cost), check:chkMoney(cost)}; },
  settle({owed, paid, who}){ const d = owed - paid, p = who === 'creditor' ? d : -d;
    return {given:[`${who === 'creditor' ? 'Paid a creditor' : 'A debtor paid'} ${INR(paid)} in full settlement of ${INR(owed)}`], find:'Change in capital (+ or −)', unit:'₹', ph:'e.g. 500 or -1200',
      steps:[`Discount = ${fmt(owed, 0)} − ${fmt(paid, 0)} = ${INR(d)}`, who === 'creditor' ? `Creditors ↓ ${fmt(owed, 0)} (full amount), Cash ↓ ${fmt(paid, 0)}; the difference is <b>discount received</b> — a gain` : `Debtors ↓ ${fmt(owed, 0)} (full amount), Cash ↑ ${fmt(paid, 0)}; the difference is <b>discount allowed</b> — a loss`, `Answer: capital ${p >= 0 ? '↑' : '↓'} by <b>${INR(d)}</b> (${p >= 0 ? '+' : M}${fmt(d, 0)})`], ans:p, ansText:(p >= 0 ? '+' : M) + INR(d), check:chkMoney(p)}; },
  drcr({txt, l}){ const dr = l.filter(x => drcrModern(x.acc.m, x.inc) === 'Dr'), cr = l.filter(x => drcrModern(x.acc.m, x.inc) === 'Cr');
    return {given:[txt], find:'Account(s) debited and credited', ph:'e.g. Cash Dr, Capital Cr',
      steps:[`Accounts affected: ${l.map(x => `<b>${x.acc.n}</b>`).join(', ')}`, `Modern approach: ${l.map(x => `${x.acc.n} — ${modernWhy(x.acc, x.inc)}`).join('; ')}`, `Traditional approach: ${l.map(x => `${x.acc.n} — ${tradWhy(x.acc, x.inc)}`).join('; ')}`, `Answer: <b>${dr.map(x => `${x.acc.n} Dr ${fmt(x.amt, 0)}`).join(', ')}; ${cr.map(x => `${x.acc.n} Cr ${fmt(x.amt, 0)}`).join(', ')}</b>`],
      ans:NaN, check:chkDrCr(dr.map(x => x.acc.n), cr.map(x => x.acc.n)), ansText:`${dr.map(x => x.acc.n).join(' & ')} Dr; ${cr.map(x => x.acc.n).join(' & ')} Cr`}; },
  classify({n, label}){ const a = accFind(n);
    return {given:[`Account: ${label || n}`], find:'Type under the modern approach; type (and sub-type) under the traditional approach', ph:'e.g. Liability; Personal',
      steps:[`Modern: is it something owned (asset), owed (liability), the owner's claim (capital), an income/gain or an expense/loss? → <b>${MTYPE[a.m]}</b>`, `Traditional: a person or something that represents a person → personal; a property or possession → real; an expense/loss/income/gain → nominal. → <b>${TTYPE[a.t]}${a.ts ? ' (' + TSUB[a.ts] + ')' : ''}</b>${a.note ? '. ' + a.note : ''}`, `Normal balance: <b>${normalBal(a.m)}</b>`, `Answer: <b>${MTYPE[a.m]}; ${TTYPE[a.t]}${a.ts ? ' (' + TSUB[a.ts] + ')' : ''}</b>`],
      ans:NaN, check:chkClass(a.m, a.t), ansText:`${MTYPE[a.m]}; ${TTYPE[a.t]}${a.ts ? ' (' + TSUB[a.ts] + ')' : ''}`}; },
};
const TOPICS = {eq:'Accounting equation', miss:'Missing value', drcr:'Debit or credit?', cls:'Classify the account', tacc:'T-account'};
const X = (id, topic, src, q, tpl, p) => ({id, topic, src, q, tpl, p});
const RAVI_INC = [['Profit on sale to Sita', 12000], ['Profit on cash sale', 5000], ['Commission', 1500]], RAVI_EXP = [['Loss on cash sale', 1500], ['Rent', 6000], ['Outstanding salary', 4000], ['Insurance (current period)', 2400]];
const MEENA_INC = [['Profit on sale to Bharat', 10000], ['Profit on cash sale', 7200], ['Discount received', 1000], ['Rent earned', 9000]], MEENA_EXP = [['Discount allowed', 1200], ['Interest on loan', 1000], ['Depreciation', 2000], ['Free samples', 3000], ['Loss on sale of machinery', 2000]];
const EX = [
 X('e1', 'eq', 'Illustration 1', `Ravi commenced business on 1 April 2026. Transactions for April:<ol style="margin:4px 0;padding-left:20px">${RAVI_TXT.map(t => `<li>${t}</li>`).join('')}</ol>Show the accounting equation and find the capital on 30 April 2026.`, T.eqCapital, {P:PRESETS.ravi}),
 X('e2', 'eq', 'Illustration 1', 'Ravi (same 15 transactions): what is the total of the Balance Sheet as at 30 April 2026?', T.eqAssets, {P:PRESETS.ravi}),
 X('e3', 'eq', 'Illustration 1', 'Ravi (same 15 transactions): compute the net profit for April from the incomes and expenses, and cross-check it from the capitals.', T.profitList, {who:'Ravi', inc:RAVI_INC, exp:RAVI_EXP, cc:297600, oc:300000, add:0, dr:7000}),
 X('e4', 'eq', 'Illustration 2', `Meena's transactions (April–May 2026):<ol style="margin:4px 0;padding-left:20px">${MEENA_TXT.map(t => `<li>${t}</li>`).join('')}</ol>Prepare the accounting equation and find the closing capital.`, T.eqCapital, {P:PRESETS.meena}),
 X('e5', 'eq', 'Illustration 2', 'Meena (same 14 transactions): net profit for the period?', T.profitList, {who:'Meena', inc:MEENA_INC, exp:MEENA_EXP, cc:443000, oc:400000, add:25000, dr:0}),
 X('e6', 'eq', 'Illustration 2', 'Meena (same 14 transactions): total of the Balance Sheet as at 31 May 2026?', T.eqAssets, {P:PRESETS.meena}),
 X('m1', 'miss', 'Book (a)', 'Assets ₹5,00,000; Liabilities ₹1,20,000. Find capital.', T.missing, {A:500000, L:120000}),
 X('m2', 'miss', 'Book (b)', 'Liabilities ₹75,000; Capital ₹2,25,000. Find total assets.', T.missing, {L:75000, C:225000}),
 X('m3', 'miss', 'Book (c)', 'Capital ₹4,50,000; Creditors ₹80,000; Bank loan ₹70,000. Find total assets.', T.missing, {L:150000, C:450000, parts:['Liabilities = Creditors 80,000 + Bank loan 70,000 = ₹1,50,000']}),
 X('m4', 'miss', 'Book (d)', 'Non-current assets ₹3,00,000; current assets ₹1,40,000; non-current liabilities ₹1,00,000; current liabilities ₹60,000. Find capital.', T.missing, {A:440000, L:160000, parts:['Assets = 3,00,000 + 1,40,000 = ₹4,40,000', 'Liabilities = 1,00,000 + 60,000 = ₹1,60,000']}),
 X('m5', 'miss', 'Book (e)', 'Total assets ₹3,60,000; Capital ₹2,40,000. Find liabilities.', T.missing, {A:360000, C:240000}),
 X('m6', 'miss', 'Book', 'Ajay started business on 1 April 2026 with capital ₹2,00,000. During the year he introduced further capital ₹50,000 and withdrew ₹30,000. On 31 March 2027 his assets were ₹4,10,000 and liabilities ₹90,000. Find the profit.', T.profit, {oc:200000, add:50000, dr:30000, A:410000, L:90000}),
 X('m7', 'miss', 'Book', 'At the beginning of the year a firm had assets ₹4,00,000 and liabilities ₹1,50,000. During the year it earned profit ₹60,000; the owner withdrew ₹25,000 and brought in additional capital ₹15,000. Liabilities at the end were ₹1,10,000. Find closing assets.', T.closingAssets, {A0:400000, L0:150000, profit:60000, dr:25000, add:15000, L1:110000}),
 X('m8', 'miss', 'Book', 'Balances: Cash ₹30,000; Debtors ₹45,000; Stock ₹60,000; Furniture ₹25,000; Creditors ₹35,000; Bank overdraft ₹15,000; Outstanding wages ₹5,000. Find capital.', T.missing, {A:160000, L:55000, parts:['Assets = 30,000 + 45,000 + 60,000 + 25,000 = ₹1,60,000', 'Liabilities = 35,000 + 15,000 + 5,000 = ₹55,000 (bank overdraft is a liability, not an asset)']}),
 X('m9', 'miss', 'Self-test', 'Opening capital ₹1,00,000; closing capital ₹1,40,000; drawings ₹20,000; no additional capital. Profit?', T.profit, {oc:100000, dr:20000, cc:140000}),
 X('m10', 'miss', 'Self-test', 'Goods sold for ₹15,000 at 25% profit on sale. What was the cost?', T.saleCost, {sp:15000, pct:25, on:'sale'}),
 X('m11', 'miss', 'Book MCQ', 'Goods costing ₹10,000 were sold for ₹12,000 cash. By how much do total assets change?', T.sale, {cost:10000, sp:12000, ask:'assets'}),
 X('m12', 'miss', 'Book MCQ', 'Paid a creditor ₹19,500 in full settlement of ₹20,000. Change in capital (+/−)?', T.settle, {owed:20000, paid:19500, who:'creditor'}),
 X('m13', 'miss', 'Illustration 2', 'Bharat paid ₹58,800 in full settlement of ₹60,000 due. Change in capital (+/−)?', T.settle, {owed:60000, paid:58800, who:'debtor'}),
 X('m14', 'miss', 'Self-test', 'Rent received ₹9,000 of which ₹2,000 is for next year. By how much does capital increase?', T.custom, {given:['Received ₹9,000', '₹2,000 relates to next year'], find:'Increase in capital', unit:'₹', ans:7000, ansText:'₹7,000', check:chkMoney(7000), steps:['Cash ↑ 9,000 (asset)', 'Only the part earned this year is income: 9,000 − 2,000 = ₹7,000 → capital ↑', 'The ₹2,000 received in advance is a liability (income received in advance) ↑', 'Equation: Cash +9,000 = Liability +2,000 + Capital +7,000 ✔', 'Answer: capital ↑ by <b>₹7,000</b>']}),
 X('m15', 'miss', 'Case', 'Kavya, a home-baker, says: "I bought an oven for ₹40,000 on credit, so my capital has gone down by ₹40,000." By how much has her capital actually changed?', T.custom, {given:['Oven bought on credit ₹40,000'], find:'Change in capital', unit:'₹', ans:0, ansText:'No change (0)', check:v => { const u = parseAns(v); return !isFinite(u) ? (/no change|nil|zero|unchanged|same/i.test(v) ? 'ok' : 'blank') : Math.abs(u) < 0.5 ? 'ok' : 'no'; }, steps:['Oven (asset) ↑ ₹40,000', 'Creditors (liability) ↑ ₹40,000', 'Equation: +40,000 = +40,000 + 0 — capital is <b>unchanged</b>. Capital falls only through expenses, losses or drawings.', 'Answer: <b>0</b> (no change)']}),
 X('m16', 'miss', 'Book', 'Each line shows a change in the equation: "Stock −5,000; Debtors +6,500; Capital +1,500". State the transaction.', T.custom, {given:['Stock −5,000; Debtors +6,500; Capital +1,500'], find:'A possible transaction', ph:'describe it', ans:NaN, check:chkWords(['sold', 'sale', 'sells'], []), ansText:'Sold goods costing ₹5,000 for ₹6,500 on credit', steps:['Stock falls by 5,000 → goods went out at cost', 'Debtors rise by 6,500 → sold on credit at that price', 'Capital rises by 1,500 = 6,500 − 5,000 = profit', 'Answer: <b>Goods costing ₹5,000 sold on credit for ₹6,500</b>']}),
 X('m17', 'miss', 'Book', '"Outstanding Rent +2,000; Capital −2,000". State the transaction.', T.custom, {given:['Outstanding Rent +2,000; Capital −2,000'], find:'A possible transaction', ph:'describe it', ans:NaN, check:chkWords(['rent'], ['paid rent', 'rent paid']), ansText:'Rent ₹2,000 due but not paid', steps:['A liability (outstanding rent) is created and capital falls', 'An expense that is not yet paid', 'Answer: <b>Rent ₹2,000 is due but not paid (outstanding)</b>']}),
 ...TXNS.slice(0, 12).map((t, i) => X('h' + (i + 1), 'drcr', 'Harsh ' + (i + 1), `Harsh: ${t.txt}. Which account is debited and which credited?`, T.drcr, {txt:t.txt, l:t.l})),
 X('h13', 'drcr', 'Riya case', 'Riya bought sewing machines from Usha Ltd. on credit ₹60,000. Which account is debited and which credited?', T.drcr, {txt:TXNS[12].txt, l:TXNS[12].l}),
 X('h14', 'drcr', 'Riya case', 'Riya: electricity bill ₹3,200 is unpaid. Accounts debited and credited?', T.drcr, {txt:TXNS[14].txt, l:TXNS[14].l}),
 X('h15', 'drcr', 'Riya case', 'Riya received ₹8,000 from a customer as advance for a bridal order. Accounts debited and credited?', T.drcr, {txt:TXNS[15].txt, l:TXNS[15].l}),
 X('h16', 'drcr', 'Competency', 'Tanvi paid ₹12,000 shop rent through Google Pay from the business bank account. Her friend says "Bank is real, so credit Bank because it goes out." Give the correct entry (the reasoning is in the steps).', T.drcr, {txt:TXNS[17].txt, l:TXNS[17].l}),
 X('c1', 'cls', 'Book', 'Classify <b>Bank (SBI) A/c</b> under both approaches.', T.classify, {n:'Bank', label:'Bank (SBI) A/c'}),
 X('c2', 'cls', 'Book', 'Classify <b>Outstanding Salary</b> under both approaches.', T.classify, {n:'Outstanding Salary'}),
 X('c3', 'cls', 'Book', 'Classify <b>Goodwill</b> under both approaches.', T.classify, {n:'Goodwill'}),
 X('c4', 'cls', 'Book', 'Classify <b>Drawings</b> under both approaches.', T.classify, {n:'Drawings'}),
 X('c5', 'cls', 'Book', 'Classify <b>Prepaid Insurance</b> under both approaches.', T.classify, {n:'Prepaid Insurance'}),
 X('c6', 'cls', 'Book', 'Classify <b>Discount Received</b> under both approaches.', T.classify, {n:'Discount Received'}),
 X('c7', 'cls', 'Book', 'Classify <b>Bank Overdraft</b> under both approaches.', T.classify, {n:'Bank Overdraft'}),
 X('c8', 'cls', 'Self-test', 'Classify <b>Commission received in advance</b> under both approaches.', T.classify, {n:'Commission Received in Advance'}),
 X('c9', 'cls', 'Book', 'Classify <b>Bad Debts</b> under both approaches.', T.classify, {n:'Bad Debts'}),
 X('c10', 'cls', 'Self-test', 'What is the normal balance of Discount Received A/c — debit or credit?', T.custom, {given:['Discount Received A/c'], find:'Normal balance', ph:'debit / credit', ans:NaN, check:chkWords(['credit', 'cr'], ['debit', 'dr']), ansText:'Credit', steps:['Discount received is a gain (revenue)', 'Revenues/gains increase on the credit side (CLIC)', 'Answer: <b>credit balance</b>']}),
 X('c11', 'cls', 'Self-test', 'Sales Return A/c increases. Is it debited or credited?', T.custom, {given:['Sales Return ↑'], find:'Debit or credit', ph:'debit / credit', ans:NaN, check:chkWords(['debit', 'dr'], ['credit', 'cr']), ansText:'Debit', steps:['Sales return reduces sales (revenue ↓)', 'A decrease in revenue goes to the opposite side of its increase → debit', 'Answer: <b>debited</b>']}),
 X('t1', 'tacc', 'Harsh', 'Post Harsh\'s 12 transactions (see Dr/Cr machine) to the Cash Account and balance it. What is the closing cash balance?', T.custom, {given:['Receipts: capital 1,00,000; commission 2,000', 'Payments: rent 5,000; bank 10,000; drawings 3,000; Ravi 29,500'], find:'Balance of Cash A/c', unit:'₹', ans:54500, ansText:'₹54,500 (debit balance)', check:chkMoney(54500), steps:['Debit side (receipts): To Capital 1,00,000 + To Commission 2,000 = ₹1,02,000', 'Credit side (payments): By Rent 5,000 + By Bank 10,000 + By Drawings 3,000 + By Ravi 29,500 = ₹47,500', 'Balance c/d = 1,02,000 − 47,500 = ₹54,500 on the credit side; totals 1,02,000 both sides', tacc('Cash Account', [['To Capital A/c', 100000, '(1)'], ['To Commission A/c', 2000, '(5)']], [['By Rent A/c', 5000, '(4)'], ['By Bank A/c', 10000, '(6)'], ['By Drawings A/c', 3000, '(7)'], ['By Ravi', 29500, '(8)']], {bal:true}), 'Answer: <b>₹54,500 debit balance</b> (brought down on the debit side)']}),
 X('t2', 'tacc', 'Riya case', 'Riya bought sewing machines from Usha Ltd. on credit ₹60,000 and paid ₹25,000 by cheque. Show Usha Ltd.\'s account. What balance does it show?', T.custom, {given:['Credit purchase 60,000', 'Paid 25,000'], find:'Balance of Usha Ltd. A/c', unit:'₹', ans:35000, ansText:'₹35,000 (credit balance)', check:chkMoney(35000), steps:['Usha Ltd. is a creditor: credit when she gives (machines), debit when we pay', 'Credit side: By Machinery A/c 60,000; Debit side: To Bank A/c 25,000', 'Balance c/d = 60,000 − 25,000 = ₹35,000 on the debit side; brought down on the credit side', tacc('Usha Ltd.', [['To Bank A/c', 25000, 'June']], [['By Machinery A/c', 60000, 'June']], {bal:true}), 'Answer: <b>₹35,000 credit balance</b> (still owed to Usha Ltd.)']}),
 X('t3', 'tacc', 'Riya case', 'In Riya\'s June transactions (Usha Ltd. 60,000 on credit, paid 25,000; electricity 3,200 unpaid; advance 8,000 from a customer; trademark 15,000 by cheque), what is the total of the accounts that show a credit balance?', T.custom, {given:['Five transactions'], find:'Total of credit balances', unit:'₹', ans:46200, ansText:'₹46,200', check:chkMoney(46200), steps:['Credit balances belong to liabilities (and capital/incomes)', 'Usha Ltd. 60,000 − 25,000 = 35,000; Outstanding Electricity 3,200; Advance from Customer 8,000', 'Total = 35,000 + 3,200 + 8,000 = <b>₹46,200</b>', 'Answer: <b>₹46,200</b>']}),
];

/* ---------- random problem generators ---------- */
const NAMES = ['Ravi', 'Sita', 'Mohan', 'Arun', 'Bharat', 'Neha', 'Kapoor & Co.', 'Gupta Bros.', 'Usha Ltd.', 'Priya', 'Rahul', 'Mehta & Sons'];
const R5 = (a, b, step = 5000) => rnd(a / step, b / step) * step;
const GEN = {
  miss(){ const k = pick(['C', 'A', 'L', 'P', 'CA']);
    if (k === 'C'){ const A = R5(200000, 900000), L = R5(50000, A / 2); return {q:`Assets ${INR(A)}; Liabilities ${INR(L)}. Find capital.`, tpl:T.missing, p:{A, L}}; }
    if (k === 'A'){ const L = R5(50000, 300000), C = R5(100000, 600000); return {q:`Liabilities ${INR(L)}; Capital ${INR(C)}. Find total assets.`, tpl:T.missing, p:{L, C}}; }
    if (k === 'L'){ const C = R5(100000, 600000), A = C + R5(20000, 300000); return {q:`Total assets ${INR(A)}; Capital ${INR(C)}. Find liabilities.`, tpl:T.missing, p:{A, C}}; }
    if (k === 'P'){ const oc = R5(100000, 500000), add = pick([0, 0, R5(10000, 80000)]), dr = R5(5000, 60000, 1000), p = R5(-40000, 150000), L = R5(30000, 200000), A = oc + add + p - dr + L; return {q:`Opening capital ${INR(oc)}; ${add ? `additional capital ${INR(add)}; ` : ''}drawings ${INR(dr)}. Closing assets ${INR(A)}, liabilities ${INR(L)}. Find the profit or loss.`, tpl:T.profit, p:{oc, add, dr, A, L}}; }
    const A0 = R5(200000, 600000), L0 = R5(50000, A0 / 2), profit = R5(20000, 120000), dr = R5(5000, 40000, 1000), add = pick([0, R5(10000, 50000)]), L1 = R5(40000, 200000); return {q:`Opening assets ${INR(A0)}, liabilities ${INR(L0)}. Profit ${INR(profit)}, drawings ${INR(dr)}${add ? `, additional capital ${INR(add)}` : ''}. Closing liabilities ${INR(L1)}. Find closing assets.`, tpl:T.closingAssets, p:{A0, L0, profit, dr, add, L1}}; },
  sale(){ const k = pick(['cap', 'cost', 'settle']);
    const pct = pick([10, 20, 25, 50]), on = pick(['cost', 'sale']); let cost, sp;   // whole-rupee figures by construction
    if (on === 'cost'){ cost = R5(4000, 60000, 1000); sp = cost * (100 + pct) / 100; } else { sp = R5(5000, 60000, 1000); cost = sp * (100 - pct) / 100; }
    if (k === 'cap'){ const via = pick(['cash', 'credit']); return {q:`Sold goods costing ${INR(cost)} at a profit of ${pct}% on ${on} ${via === 'credit' ? 'on credit' : 'for cash'}. Change in capital?`, tpl:T.sale, p:{cost, sp, via}}; }
    if (k === 'cost') return {q:`Goods sold for ${INR(sp)} at ${pct}% profit on ${on}. Find the cost.`, tpl:T.saleCost, p:{sp, pct, on}};
    const owed = R5(10000, 80000, 1000), disc = pick([2, 5, 10]) * owed / 100, who = pick(['creditor', 'debtor']); return {q:`${who === 'creditor' ? 'Paid ' + pick(NAMES) : pick(NAMES) + ' paid'} ${INR(owed - disc)} in full settlement of ${INR(owed)}. Change in capital (+/−)?`, tpl:T.settle, p:{owed, paid:owed - disc, who}}; },
  drcr(){ const nm = pick(NAMES), a = R5(2000, 90000, 500), items = [
      [`Purchased goods from ${nm} on credit ${INR(a)}`, [ln(A_('Purchases'), true, a), ln(P_(nm, 'creditor'), true, a)]],
      [`Sold goods to ${nm} on credit ${INR(a)}`, [ln(P_(nm, 'debtor'), true, a), ln(A_('Sales'), true, a)]],
      [`Paid salary ${INR(a)} by cheque`, [ln(A_('Salary'), true, a), ln(A_('Bank'), false, a)]],
      [`Received interest ${INR(a)} in cash`, [ln(A_('Cash'), true, a), ln(A_('Interest Received'), true, a)]],
      [`Cash withdrawn from bank for office use ${INR(a)}`, [ln(A_('Cash'), true, a), ln(A_('Bank'), false, a)]],
      [`Goods withdrawn by the owner for personal use, cost ${INR(a)}`, [ln(A_('Drawings'), true, a), ln(A_('Purchases'), false, a)]],
      [`Received ${INR(a)} from ${nm}, a debtor, in cash`, [ln(A_('Cash'), true, a), ln(P_(nm, 'debtor'), false, a)]],
      [`Paid ${INR(a)} to ${nm}, a creditor, by cheque`, [ln(P_(nm, 'creditor'), false, a), ln(A_('Bank'), false, a)]],
      [`Rent ${INR(a)} is due but unpaid`, [ln(A_('Rent'), true, a), ln(A_('Outstanding Rent'), true, a)]],
      [`Bought furniture for cash ${INR(a)}`, [ln(A_('Furniture'), true, a), ln(A_('Cash'), false, a)]],
      [`Charged depreciation ${INR(a)} on machinery`, [ln(A_('Depreciation'), true, a), ln(A_('Machinery'), false, a)]],
      [`Goods costing ${INR(a)} lost by fire`, [ln(A_('Loss by Fire'), true, a), ln(A_('Purchases'), false, a)]],
      [`Paid insurance premium ${INR(a)} in cash`, [ln(A_('Insurance'), true, a), ln(A_('Cash'), false, a)]],
      [`Took a loan of ${INR(a)} from the bank, credited to the bank account`, [ln(A_('Bank'), true, a), ln(A_('Bank Loan'), true, a)]],
      [`Bad debts ${INR(a)}: ${nm} could not pay`, [ln(A_('Bad Debts'), true, a), ln(P_(nm, 'debtor'), false, a)]],
      [`Commission ${INR(a)} received in advance (cash)`, [ln(A_('Cash'), true, a), ln(A_('Commission Received in Advance'), true, a)]],
    ], [txt, l] = pick(items); return {q:`${txt}. Which account is debited and which credited?`, tpl:T.drcr, p:{txt, l}}; },
  cls(){ const a = pick(ACC.filter(x => !['Purchases Return', 'Sales Return'].includes(x.n))); return {q:`Classify <b>${a.n}</b> under both approaches.`, tpl:T.classify, p:{n:a.n}}; },
};
function genEx(topic){ const g = GEN[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS[topic] || topic, src:'Random practice'}, g)); }
let EXF = 'all';
RL.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX.length} questions. Money answers as numbers (<code>297600</code>); Dr/Cr answers as <code>Cash Dr, Capital Cr</code> (or <code>Dr Cash; Cr Capital</code>); classification as <code>Asset; Real</code>.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS)].map(([k, v]) => `<button class="btn small ${EXF === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${[['miss', 'Missing value / profit'], ['sale', 'Sale, discount & capital'], ['drcr', 'Debit or credit?'], ['cls', 'Classify an account']].map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX.filter(e => EXF === 'all' || e.topic === EXF).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS[e.topic]}, e)))).join('')}</div>`;
AL.ex = () => { $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF = b.dataset.f; go('ex'); } }; $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx(b.dataset.gen), {fresh:true}))); };

/* ---------- quiz ---------- */
const AR = ['Both A and R are true, and R is the correct explanation of A', 'Both A and R are true, but R is not the correct explanation of A', 'A is true but R is false', 'A is false but R is true'];
QZ.bank = [
 {q:'Which transaction does <b>not</b> change total assets?', opts:['Cash deposited into bank', 'Purchased goods on credit', 'Paid salary', 'Capital introduced'], a:0, why:'Cash ↓ and Bank ↑ by the same amount; the other three change the total.'},
 {q:'Goods costing ₹10,000 sold for ₹12,000 cash. Total assets will:', opts:['increase by ₹2,000', 'increase by ₹12,000', 'decrease by ₹10,000', 'remain the same'], a:0, why:'Stock ↓ 10,000, Cash ↑ 12,000: net +2,000 (the profit).'},
 {q:'Outstanding salary ₹3,000 is recorded. The effect is:', opts:['Liability ↑, Capital ↓', 'Asset ↓, Capital ↓', 'Asset ↑, Liability ↑', 'No effect'], a:0, why:'An expense not yet paid creates a liability and reduces capital.'},
 {q:'Assets ₹2,50,000; capital ₹1,80,000. Liabilities are:', opts:['₹70,000', '₹4,30,000', '₹1,80,000', '₹2,50,000'], a:0, why:'L = A − C = 2,50,000 − 1,80,000.'},
 {q:'The accounting equation is based on the concept of:', opts:['dual aspect', 'going concern', 'matching', 'money measurement'], a:0, why:'Every transaction has two aspects of equal amount.'},
 {q:'Paid a creditor ₹19,500 in full settlement of ₹20,000. Capital:', opts:['increases by ₹500', 'decreases by ₹500', 'no change', 'decreases by ₹19,500'], a:0, why:'Discount received ₹500 is a gain.'},
 {q:'An increase in a liability is recorded on the:', opts:['credit side', 'debit side', 'either side', 'it is not recorded'], a:0, why:'CLIC: liabilities increase on the credit side.'},
 {q:'Outstanding Wages Account is a:', opts:['Representative personal account', 'Nominal account', 'Real account', 'Natural personal account'], a:0, why:'It represents the workers to whom wages are due.'},
 {q:'Goodwill Account is a:', opts:['Intangible real account', 'Personal account', 'Nominal account', 'Tangible real account'], a:0, why:'An asset that cannot be touched: intangible real.'},
 {q:'Which account normally has a credit balance?', opts:['Capital', 'Drawings', 'Discount allowed', 'Furniture'], a:0, why:'Capital increases on the credit side; the others are debit-balance accounts.'},
 {q:'Under the traditional approach, Bank Account is:', opts:['Personal', 'Real', 'Nominal', 'Asset'], a:0, why:'The bank is an artificial person. ("Asset" is the modern classification.)'},
 {q:'A decrease in an expense is:', opts:['credited', 'debited', 'ignored', 'added to capital directly'], a:0, why:'Expenses increase on the debit side, so a decrease is credited (e.g. purchases return).'},
 {q:'Purchased goods for ₹50,000 cash. In the accounting equation:', opts:['Stock ↑ 50,000, Cash ↓ 50,000', 'Capital ↓ 50,000, Cash ↓ 50,000', 'Stock ↑ 50,000, Creditors ↑ 50,000', 'No change'], a:0, why:'Purchases increase stock; they are not deducted from capital in equation questions.'},
 {q:'Goods taken by the proprietor for personal use are recorded at:', opts:['cost', 'selling price', 'market price', 'cost + 10%'], a:0, why:'Drawings of goods are always at cost.'},
 {q:'Which is an asset?', opts:['Prepaid rent', 'Outstanding salary', 'Bank overdraft', 'Income received in advance'], a:0, why:'Prepaid rent is a benefit still to be received; the other three are liabilities.'},
 {q:'Paying last month\'s outstanding rent now:', opts:['reduces cash and the liability', 'reduces cash and capital', 'reduces capital only', 'increases liability'], a:0, why:'Capital was reduced when the rent became due; paying it settles the liability.'},
 {q:'Profit 25% on cost means profit as a % of sale price is:', opts:['20%', '25%', '30%', '12.5%'], a:0, why:'Cost 100 → SP 125; profit 25/125 = 20% of sale.'},
 {q:'Closing capital ₹3,20,000; opening ₹2,00,000; additional capital ₹50,000; drawings ₹30,000. Profit =', opts:['₹1,00,000', '₹1,70,000', '₹40,000', '₹1,40,000'], a:0, why:'3,20,000 − 2,00,000 − 50,000 + 30,000.'},
 {q:'Under the modern approach, Purchases Account is a/an:', opts:['Expense', 'Asset', 'Liability', 'Revenue'], a:0, why:'Cost of goods bought; increase is debited.'},
 {q:'Drawings Account is debited because:', opts:['it reduces capital, and a decrease in capital is debited', 'it is an expense', 'it is an asset', 'it is a liability'], a:0, why:'Drawings is a contra-capital account with a debit balance.'},
 {q:'"Debit the receiver, credit the giver" applies to:', opts:['Personal accounts', 'Real accounts', 'Nominal accounts', 'All accounts'], a:0, why:'Golden rule for personal accounts.'},
 {q:'Loss of goods by fire (uninsured) affects the equation as:', opts:['Stock ↓, Capital ↓', 'Stock ↓, Liability ↑', 'Cash ↓, Capital ↓', 'No effect'], a:0, why:'A loss reduces capital; the goods (stock) are gone.'},
 {q:'Debit means:', opts:['the left-hand side of an account', 'a decrease', 'an increase', 'the right-hand side of an account'], a:0, why:'Debit = left, credit = right; the effect depends on the account type.'},
 {q:'Which is a representative personal account?', opts:['Accrued interest', 'Interest received', 'Investments', 'Bank'], a:0, why:'Accrued interest represents the party who owes us the interest.'},
 {q:'Received ₹12,000 rent of which ₹3,000 is for next month. Capital increases by:', opts:['₹9,000', '₹12,000', '₹3,000', 'nil'], a:0, why:'Only the earned part (9,000) is income; 3,000 is a liability (received in advance).'},
 {q:'Sold machinery of book value ₹15,000 for ₹13,000 cash. Effect on capital:', opts:['decreases by ₹2,000', 'increases by ₹13,000', 'decreases by ₹15,000', 'no change'], a:0, why:'Loss on sale 2,000 reduces capital; assets change: machinery −15,000, cash +13,000.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Withdrawal of goods by the proprietor reduces both assets and capital. <b>R:</b> Drawings are recorded at cost and reduce the owner\'s claim.', opts:AR, a:0, why:'Both true; R explains A.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Receipt of cash from a debtor increases total assets. <b>R:</b> Cash is an asset.', opts:AR, a:3, why:'A is false — cash ↑ and debtors ↓, total unchanged. R is true.'},
 {type:'Assertion–Reason', q:'<b>A:</b> The accounting equation always balances. <b>R:</b> Every transaction has two aspects of equal amount.', opts:AR, a:0, why:'Dual aspect is exactly why it balances.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Drawings Account is debited when the owner withdraws cash. <b>R:</b> Drawings reduce capital and a decrease in capital is debited.', opts:AR, a:0, why:'Both true; R explains A.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Prepaid Rent Account is a nominal account. <b>R:</b> Rent is an expense.', opts:AR, a:3, why:'Prepaid rent is a representative personal account (an asset); R is true but A is false.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Nominal accounts are closed at the end of the year. <b>R:</b> They are transferred to the Trading and Profit &amp; Loss Account.', opts:AR, a:0, why:'Expenses and incomes are temporary accounts closed to the P&amp;L.'},
 {type:'Case', q:'Riya Boutique paid ₹25,000 by cheque to Usha Ltd., a creditor. Under the traditional approach:', opts:['Usha Ltd. (personal) Dr — receiver; Bank (personal) Cr — giver', 'Usha Ltd. Dr — real, comes in; Bank Cr — real, goes out', 'Bank Dr — receiver; Usha Ltd. Cr — giver', 'Purchases Dr; Bank Cr'], a:0, why:'Both are personal accounts: debit the receiver (Usha Ltd.), credit the giver (bank).'},
 {type:'Case', q:'Tanvi\'s friend says "Bank is real, so credit Bank because it goes out." The reasoning is:', opts:['wrong — Bank is a personal (artificial) account: credit the giver', 'right — Bank is a real account', 'wrong — Bank should be debited', 'wrong — Rent should be credited'], a:0, why:'The Dr/Cr is right (Rent Dr, Bank Cr) but the rule quoted is the wrong one.'},
];
RL.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">MCQ, Assertion–Reason and case questions from both chapters. Every answer comes with its reason; your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AL.quiz = () => quizStart();

/* ---------- format sheet ---------- */
RL.sheet = () => `
 <section class="panel"><h2>Format &amp; formula sheet — Chapters 5–6</h2>
  ${table(['Topic', 'Must remember'], [['Equation', '<b>A = L + C</b> · C = A − L · L = A − C · expanded: A = L + (Opening capital + Additional capital + Profit/Income − Loss/Expenses − Drawings)'], ['Profit from capitals', 'Profit = Closing capital − Opening capital − Additional capital + Drawings'], ['Sale of goods', 'Stock ↓ at <b>cost</b>; Cash/Debtors ↑ at sale price; Capital ± profit/loss. Profit p% on cost: SP = Cost × (100 + p)/100. Profit p% on sale: Cost = SP × (100 − p)/100'], ['Outstanding / prepaid', 'Outstanding expense: Liability ↑, Capital ↓ · Prepaid expense: Asset ↑ (only the used part reduces capital) · Accrued income: Asset ↑, Capital ↑ · Income in advance: Liability ↑'], ['Full settlement', 'Debtor pays less: discount allowed = loss (Capital ↓) · Creditor accepts less: discount received = gain (Capital ↑)'], ['Drawings', 'Cash or goods (at cost) taken by the owner, or private expenses paid from business: Asset ↓, Capital ↓'], ['Modern rules', '<b>DEAD CLIC</b>: Debit ↑ in Expenses, Assets, Drawings · Credit ↑ in Liabilities, Income, Capital · a decrease goes to the opposite side'], ['Golden rules', 'Personal: Dr the receiver, Cr the giver · Real: Dr what comes in, Cr what goes out · Nominal: Dr all expenses &amp; losses, Cr all incomes &amp; gains'], ['Normal balances', 'Debit: assets, expenses, losses, drawings, purchases, sales return · Credit: liabilities, capital, incomes, gains, sales, purchases return'], ['Classification', 'Bank = personal (artificial) · Capital, Drawings = personal · Outstanding/prepaid/accrued/advance = representative personal · Goodwill, patents = real (intangible) · Purchases, Sales = real (goods); modern: expense / revenue']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Deducting purchases from capital in equation questions (purchases increase <b>stock</b>).</li>
  <li>Recording goods withdrawn, free samples or goods lost at selling price instead of <b>cost</b>.</li>
  <li>Reducing capital again when an outstanding expense is later <b>paid</b> (it reduces cash and the liability).</li>
  <li>Treating bank overdraft as an asset; treating prepaid expenses or accrued income as liabilities.</li>
  <li>Forgetting the <b>check line</b> "Assets = Liabilities + Capital" in figures, and the New-equation row after each transaction when asked.</li>
  <li>Calling Bank A/c "real" or Outstanding Salary "nominal" in classification questions; not writing the sub-type (natural/artificial/representative, tangible/intangible).</li>
  <li>In "state the rule" questions: write the type <b>and</b> the rule in words ("Rent A/c — Nominal — Debit all expenses and losses").</li>
  <li>Book slips: none found in our Chapter 5–6 material. Note that T.S. Grewal treats Purchases/Sales as real (goods) accounts; some books call them nominal — the Dr/Cr result is identical and CBSE accepts either approach unless the question names one.</li></ul></section>`;

LAB.examples = EX;
