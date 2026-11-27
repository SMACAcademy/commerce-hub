/* ================= Accountancy layer (shared by every Accountancy lab; loaded after kit.js) ================= */
const INR = x => rs(x, 0);                       // ₹1,25,000
const amt0 = x => (x == null || x === '' ? '' : fmt(x, 0));
const chg = x => x > 0 ? `<span class="up">+${fmt(x, 0)}</span>` : x < 0 ? `<span class="dn">${M}${fmt(-x, 0)}</span>` : '';

/* ---------- formats (same classes as the PDF pack) ---------- */
/* journal: rows = [{date, dr:[[particulars, amt]…], cr:[[particulars, amt]…], nar}] — particulars written as the student should (e.g. "Cash A/c", "Ravi") */
function jt(rows, caption){
  let tDr = 0, tCr = 0;
  const body = rows.map(r => { const L = [];
    r.dr.forEach(([a, v], i) => { tDr += v; L.push(`<tr><td class="d">${i === 0 ? (r.date || '') : ''}</td><td class="p">${a} <span class="dr">Dr.</span></td><td class="lf"></td><td class="amt">${amt0(v)}</td><td class="amt"></td></tr>`); });
    r.cr.forEach(([a, v]) => { tCr += v; L.push(`<tr><td></td><td class="p to">To ${a}</td><td class="lf"></td><td class="amt"></td><td class="amt">${amt0(v)}</td></tr>`); });
    if (r.nar) L.push(`<tr class="nar"><td></td><td colspan="4">(${r.nar})</td></tr>`); return L.join(''); }).join('');
  return `<div class="tablewrap"><table class="jt">${caption ? `<caption>${caption}</caption>` : ''}<thead><tr><th class="txt">Date</th><th class="txt">Particulars</th><th>L.F.</th><th>Dr. (₹)</th><th>Cr. (₹)</th></tr></thead><tbody>${body}<tr class="total"><td></td><td class="txt">Total</td><td></td><td class="amt">${amt0(tDr)}</td><td class="amt">${amt0(tCr)}</td></tr></tbody></table></div>`;
}
/* two-sided account / statement. left, right = [[particulars, amt, date?]…]
   o.bal → add Balance c/d, totals and Balance b/d automatically; o.cols = ['Liabilities','Assets'] for a balance sheet (no Dr/Cr, no dates); o.total=false → no totals row */
function tacc(title, left, right, o = {}){
  const sum = a => a.reduce((s, x) => s + (x[3] ? 0 : (+x[1] || 0)), 0);   // x[3] = sub-line (workings), not added to the total
  const L = left.slice(), R = right.slice(); let bd = null;
  if (o.bal){ const d = sum(L) - sum(R); if (d > 0){ R.push(['By Balance c/d', d, o.cd || '']); bd = ['L', 'To Balance b/d', d]; } else if (d < 0){ L.push(['To Balance c/d', -d, o.cd || '']); bd = ['R', 'By Balance b/d', -d]; } }
  const tl = sum(L), tr = sum(R), n = Math.max(L.length, R.length), dates = !o.cols;
  const half = (x, mid) => x ? `${dates ? `<td class="d${mid ? ' mid' : ''}">${x[2] || ''}</td>` : ''}<td class="p${!dates && mid ? ' mid' : ''}${x[3] ? ' sub' : ''}">${x[0]}</td><td class="amt">${amt0(x[1])}</td>` : `${dates ? `<td${mid ? ' class="mid"' : ''}></td>` : ''}<td${!dates && mid ? ' class="mid"' : ''}></td><td></td>`;
  let rows = ''; for (let i = 0; i < n; i++) rows += `<tr>${half(L[i], false)}${half(R[i], true)}</tr>`;
  if (o.total !== false) rows += `<tr class="total">${dates ? '<td></td>' : ''}<td></td><td class="amt">${amt0(tl)}</td>${dates ? '<td class="mid"></td>' : ''}<td${dates ? '' : ' class="mid"'}></td><td class="amt">${amt0(tr)}</td></tr>`;
  if (bd) rows += bd[0] === 'L' ? `<tr>${half([bd[1], bd[2], o.bd || ''], false)}${half(null, true)}</tr>` : `<tr>${half(null, false)}${half([bd[1], bd[2], o.bd || ''], true)}</tr>`;
  const th = o.cols ? `<tr><th class="txt">${o.cols[0]}</th><th>₹</th><th class="txt mid">${o.cols[1]}</th><th>₹</th></tr>` : `<tr><th class="txt">Date</th><th class="txt">Particulars</th><th>₹</th><th class="txt mid">Date</th><th class="txt">Particulars</th><th>₹</th></tr>`;
  return `<div class="tacc-wrap"><div class="drcr"><span>${o.cols ? '' : 'Dr.'}</span><span>${title}</span><span>${o.cols ? '' : 'Cr.'}</span></div><div class="tablewrap"><table class="tacc"><thead>${th}</thead><tbody>${rows}</tbody></table></div></div>`;
}

/* ---------- accounting-equation engine ---------- */
const EQCOLS = [['cash', 'Cash', 'A'], ['bank', 'Bank', 'A'], ['stock', 'Stock', 'A'], ['debtors', 'Debtors', 'A'], ['furniture', 'Furniture', 'A'], ['machinery', 'Machinery', 'A'], ['prepaid', 'Prepaid Exp.', 'A'],
  ['creditors', 'Creditors', 'L'], ['loan', 'Bank Loan', 'L'], ['os', 'O/s Expenses', 'L'], ['adv', 'Income in Advance', 'L'], ['capital', 'Capital', 'C']];
const eqZero = () => Object.fromEntries(EQCOLS.map(c => [c[0], 0]));
/* steps = [{txt, eff:{col:delta}, note}] → rows with running balances */
function eqRun(steps){ const bal = eqZero(), rows = []; steps.forEach((s, i) => { Object.entries(s.eff).forEach(([k, v]) => bal[k] += v); rows.push({i:i + 1, txt:s.txt, eff:s.eff, bal:Object.assign({}, bal), note:s.note}); }); return rows; }
const eqSum = (bal, g) => EQCOLS.filter(c => c[2] === g).reduce((s, c) => s + bal[c[0]], 0);
function eqTable(rows, o = {}){
  if (!rows.length) return '<p class="note">No transactions yet.</p>';
  const used = EQCOLS.filter(c => c[0] === 'cash' || c[0] === 'capital' || rows.some(r => r.eff[c[0]])), A = used.filter(c => c[2] === 'A'), L = used.filter(c => c[2] === 'L'), C = used.filter(c => c[2] === 'C');
  const head = `<tr><th rowspan="2" class="txt">Tr.</th><th class="grp" colspan="${A.length}">Assets (₹)</th><th class="eq" rowspan="2">=</th><th class="grp l" colspan="${Math.max(L.length, 1)}">Liabilities (₹)</th><th class="eq" rowspan="2">+</th><th class="grp c" colspan="${C.length}">Capital (₹)</th></tr><tr>${A.map(c => `<th>${c[1]}</th>`).join('')}${L.length ? L.map(c => `<th>${c[1]}</th>`).join('') : '<th>—</th>'}${C.map(c => `<th>${c[1]}</th>`).join('')}</tr>`;
  const cells = (f, extraL) => `${A.map(c => `<td>${f(c[0])}</td>`).join('')}<td class="eq"></td>${L.length ? L.map(c => `<td>${f(c[0])}</td>`).join('') : `<td>${extraL || ''}</td>`}<td class="eq"></td>${C.map(c => `<td>${f(c[0])}</td>`).join('')}`;
  const body = rows.map((r, k) => `<tr><td class="tx"><b>${r.i}.</b> ${r.txt}</td>${cells(c => chg(r.eff[c] || 0))}</tr>${o.balances !== false || k === rows.length - 1 ? `<tr class="${k === rows.length - 1 ? 'fin' : 'bal'}"><td>${k === rows.length - 1 ? 'Final' : 'New equation'}</td>${cells(c => amt0(r.bal[c]))}</tr>` : ''}`).join('');
  return `<div class="tablewrap"><table class="eqt">${head}${body}</table></div>`;
}
function eqScale(bal){
  const A = EQCOLS.filter(c => c[2] === 'A' && bal[c[0]]), LC = EQCOLS.filter(c => c[2] !== 'A' && bal[c[0]]), ta = eqSum(bal, 'A'), tl = eqSum(bal, 'L'), tc = eqSum(bal, 'C'), tot = Math.max(ta, tl + tc, 1);
  const cols = {A:['#2747A6', '#3D5FC9', '#5B7BE0', '#7F9AED', '#A3B6F2', '#C2CEF6', '#DCE3FA'], L:['#B4233A', '#D04A5E', '#E07B8B', '#EEA9B4'], C:['#1F7A4D']};
  const lab = c => bal[c[0]] / tot < 0.09 ? '' : `${c[1]} ${fmt(bal[c[0]], 0)}`;   // tiny segments: tooltip only
  const seg = (list, g) => list.map((c, i) => `<i style="flex:${bal[c[0]] / tot};background:${cols[g][i % cols[g].length]}" title="${c[1]} ₹${fmt(bal[c[0]], 0)}">${lab(c)}</i>`).join('');
  const ok = Math.abs(ta - tl - tc) < 0.5;
  return `<div class="scale"><div class="row"><span>Assets</span><div class="bar">${seg(A, 'A')}</div><span class="amt">${INR(ta)}</span></div><div class="row"><span>Liabilities + Capital</span><div class="bar">${LC.map((c, i) => `<i style="flex:${bal[c[0]] / tot};background:${c[2] === 'L' ? cols.L[i % 4] : cols.C[0]}" title="${c[1]} ₹${fmt(bal[c[0]], 0)}">${lab(c)}</i>`).join('')}</div><span class="amt">${INR(tl + tc)}</span></div>
  <p class="${ok ? 'tip' : 'trap'}" style="margin-top:4px"><b>Check:</b> Assets ${INR(ta)} = Liabilities ${INR(tl)} + Capital ${INR(tc)} = ${INR(tl + tc)} ${ok ? '✔ balanced' : '✘ not balanced'}</p></div>`;
}

/* ---------- account dictionary: modern type (A L C R E) + traditional type/sub-type ---------- */
const MTYPE = {A:'Asset', L:'Liability', C:'Capital', D:'Capital (reduction: Drawings)', R:'Revenue / Gain', E:'Expense / Loss'};   // D = drawings: a capital-type account that behaves like a debit account
const TTYPE = {personal:'Personal', real:'Real', nominal:'Nominal'};
const TSUB = {natural:'natural', artificial:'artificial (legal)', representative:'representative', tangible:'tangible', intangible:'intangible', goods:'goods', '':''};
const ACC = [
  ['Cash', 'A', 'real', 'tangible', ['cash in hand', 'cash account']],
  ['Bank', 'A', 'personal', 'artificial', ['bank account', 'sbi', 'hdfc bank', 'bank balance', 'cash at bank'], 'The bank is a legal person; under the traditional approach Bank A/c is <b>personal (artificial)</b>, not real.'],
  ['Capital', 'C', 'personal', 'natural', ['owner capital', 'proprietor capital', 'capital account'], 'The owner is a person → personal. Modern: Capital.'],
  ['Drawings', 'D', 'personal', 'natural', ['drawing', 'drawings account'], 'Drawings reduce capital (contra-capital, normal debit balance); traditional: personal (the owner).'],
  ['Furniture', 'A', 'real', 'tangible', ['furniture and fixtures', 'furniture account']],
  ['Machinery', 'A', 'real', 'tangible', ['machine', 'machines', 'plant and machinery', 'sewing machines', 'sewing machine', 'oven']],
  ['Building', 'A', 'real', 'tangible', ['buildings', 'premises']],
  ['Land', 'A', 'real', 'tangible', []],
  ['Stock', 'A', 'real', 'tangible', ['closing stock', 'inventory', 'stock in trade']],
  ['Investments', 'A', 'real', 'tangible', ['investment']],
  ['Goodwill', 'A', 'real', 'intangible', []],
  ['Patents', 'A', 'real', 'intangible', ['patent']],
  ['Trademark', 'A', 'real', 'intangible', ['trademarks', 'trade mark']],
  ['Debtors', 'A', 'personal', 'natural', ['debtor', 'sundry debtors', 'customer', 'customers'], 'A debtor is a person who owes us money.'],
  ['Creditors', 'L', 'personal', 'natural', ['creditor', 'sundry creditors', 'supplier', 'suppliers']],
  ['Bank Loan', 'L', 'personal', 'artificial', ['loan', 'loan from bank', 'loan from hdfc bank', 'hdfc loan', 'hdfc bank loan', 'bank loan account', 'loan account'], 'Loan from a bank/person: personal (the lender).'],
  ['Bank Overdraft', 'L', 'personal', 'artificial', ['overdraft', 'od'], 'Overdraft = money we owe the bank → liability, personal (artificial).'],
  ['Outstanding Salary', 'L', 'personal', 'representative', ['salary outstanding', 'salaries outstanding', 'outstanding salaries', 'o/s salary', 'os salary', 'salary payable', 'salary due'], 'Represents the employees to whom salary is due → representative personal; modern: liability.'],
  ['Outstanding Rent', 'L', 'personal', 'representative', ['rent outstanding', 'o/s rent', 'os rent', 'rent payable', 'rent due']],
  ['Outstanding Electricity', 'L', 'personal', 'representative', ['electricity outstanding', 'o/s electricity', 'electricity payable', 'outstanding electricity bill', 'electricity bill outstanding']],
  ['Outstanding Interest', 'L', 'personal', 'representative', ['interest outstanding', 'o/s interest', 'interest payable', 'interest due', 'outstanding interest on loan']],
  ['Prepaid Insurance', 'A', 'personal', 'representative', ['insurance prepaid', 'prepaid insurance premium', 'unexpired insurance'], 'Insurance paid in advance = benefit receivable → asset; represents the insurer → representative personal.'],
  ['Prepaid Rent', 'A', 'personal', 'representative', ['rent prepaid', 'rent paid in advance']],
  ['Accrued Interest', 'A', 'personal', 'representative', ['interest accrued', 'interest receivable', 'accrued income', 'interest due to us']],
  ['Accrued Commission', 'A', 'personal', 'representative', ['commission accrued', 'commission receivable']],
  ['Rent Received in Advance', 'L', 'personal', 'representative', ['advance rent', 'rent in advance', 'unearned rent', 'rent received advance']],
  ['Commission Received in Advance', 'L', 'personal', 'representative', ['advance commission', 'commission in advance', 'unearned commission']],
  ['Advance from Customer', 'L', 'personal', 'natural', ['advance from customers', 'customer advance', 'advance received from customer', 'advance received'], 'We owe goods/services to the customer → liability; the customer is a person → personal.'],
  ['Salary', 'E', 'nominal', '', ['salaries', 'salary paid', 'salary expense', 'salaries account']],
  ['Wages', 'E', 'nominal', '', ['wages paid']],
  ['Rent', 'E', 'nominal', '', ['rent paid', 'rent expense', 'shop rent', 'office rent']],
  ['Electricity', 'E', 'nominal', '', ['electricity expenses', 'electricity charges', 'electricity bill', 'power']],
  ['Insurance', 'E', 'nominal', '', ['insurance paid', 'insurance expense', 'insurance premium', 'insurance premium paid', 'premium']],
  ['Advertisement', 'E', 'nominal', '', ['advertising', 'advertisement expenses']],
  ['Carriage', 'E', 'nominal', '', ['carriage inwards', 'carriage outwards', 'freight', 'cartage']],
  ['Interest on Loan', 'E', 'nominal', '', ['interest paid', 'interest expense', 'loan interest', 'interest']],
  ['Commission Received', 'R', 'nominal', '', ['commission', 'commission earned', 'commission income', 'commission recd']],
  ['Interest Received', 'R', 'nominal', '', ['interest earned', 'interest income', 'interest recd']],
  ['Rent Received', 'R', 'nominal', '', ['rent earned', 'rent income', 'rent recd']],
  ['Discount Allowed', 'E', 'nominal', '', ['discount given', 'cash discount allowed']],
  ['Discount Received', 'R', 'nominal', '', ['discount recd', 'discount earned', 'cash discount received']],
  ['Bad Debts', 'E', 'nominal', '', ['bad debt', 'bad debts written off']],
  ['Depreciation', 'E', 'nominal', '', ['depreciation on machinery', 'depreciation expense']],
  ['Loss by Fire', 'E', 'nominal', '', ['loss of goods by fire', 'loss of stock by fire', 'loss of goods', 'goods lost by fire', 'fire loss']],
  ['Purchases', 'E', 'real', 'goods', ['purchase', 'goods', 'goods account', 'goods purchased', 'purchases account'], 'Goods A/c (real) is split into Purchases, Sales and Returns for convenience; modern approach: Purchases = expense.'],
  ['Sales', 'R', 'real', 'goods', ['sale', 'sales account', 'goods sold'], 'Goods going out; modern approach: Sales = revenue.'],
  ['Purchases Return', 'R', 'real', 'goods', ['purchase return', 'purchases returns', 'return outwards', 'returns outward'], 'Reduces purchases (expense ↓ → credited).'],
  ['Sales Return', 'E', 'real', 'goods', ['sale return', 'sales returns', 'return inwards', 'returns inward'], 'Reduces sales (revenue ↓ → debited).'],
  ['Input CGST', 'A', 'personal', 'representative', ['cgst input', 'input cgst account', 'input tax cgst', 'cgst input credit'], 'GST paid on purchases is an asset (credit receivable from Government).'],
  ['Input SGST', 'A', 'personal', 'representative', ['sgst input', 'input sgst account', 'input tax sgst'], 'GST paid on purchases is an asset.'],
  ['Input IGST', 'A', 'personal', 'representative', ['igst input', 'input igst account', 'input tax igst'], 'GST paid on inter-state purchases is an asset.'],
  ['Input UTGST', 'A', 'personal', 'representative', ['utgst input', 'input utgst account'], ''],
  ['Output CGST', 'L', 'personal', 'representative', ['cgst output', 'output cgst account', 'cgst payable', 'output tax cgst'], 'GST collected on sales is a liability (payable to Government).'],
  ['Output SGST', 'L', 'personal', 'representative', ['sgst output', 'output sgst account', 'sgst payable'], 'GST collected on sales is a liability.'],
  ['Output IGST', 'L', 'personal', 'representative', ['igst output', 'output igst account', 'igst payable'], 'GST collected on inter-state sales is a liability.'],
  ['Output UTGST', 'L', 'personal', 'representative', ['utgst output', 'output utgst account'], ''],
  ['Freight Inward', 'E', 'nominal', '', ['carriage inward', 'carriage inwards', 'freight inwards', 'freight on purchases', 'carriage on purchases', 'cartage inward', 'freight in'], 'Direct expense on bringing goods in.'],
  ['Carriage Outward', 'E', 'nominal', '', ['carriage outwards', 'freight outward', 'freight outwards', 'freight on sales', 'carriage on sales', 'delivery charges', 'carriage out'], 'Selling expense.'],
  ['Stationery', 'E', 'nominal', '', ['printing and stationery', 'stationery expenses', 'office stationery']],
  ['Telephone Expenses', 'E', 'nominal', '', ['telephone', 'telephone charges', 'telephone bill', 'phone bill', 'mobile expenses']],
  ['Bank Charges', 'E', 'nominal', '', ['bank service charges', 'service charges', 'bank commission']],
  ['Charity', 'E', 'nominal', '', ['donation', 'charity expenses', 'goods given as charity']],
  ['Staff Welfare Expenses', 'E', 'nominal', '', ['staff welfare', 'employee welfare', 'staff gifts', 'gifts to staff']],
  ['Insurance Claim', 'A', 'personal', 'natural', ['insurance company', 'insurance co', 'claim receivable', 'insurance claim receivable', 'insurance claim account']],
  ['Bad Debts Recovered', 'R', 'nominal', '', ['bad debt recovered', 'bad debts recovery', 'recovery of bad debts']],
  ['Interest on Capital', 'E', 'nominal', '', ['interest capital']],
  ['Interest on Drawings', 'R', 'nominal', '', ['interest drawings']],
  ['Interest on Investments', 'R', 'nominal', '', ['interest investments', 'interest on investment']],
  ['Computer', 'A', 'real', 'tangible', ['computers', 'laptop', 'office computer']],
  ['Profit on Sale of Machinery', 'R', 'nominal', '', ['profit on sale of machine', 'gain on sale of machinery', 'profit on sale of asset']],
  ['Loss on Sale of Furniture', 'E', 'nominal', '', ['loss on sale of asset', 'loss on sale of old furniture']],
  ['Loss by Theft', 'E', 'nominal', '', ['loss of goods by theft', 'goods stolen', 'theft loss', 'loss by theft of goods']],
].map(([n, m, t, ts, syn, note]) => ({n, m, t, ts, syn, note}));
const STOP = new Set(['a/c', 'ac', 'acc', 'account', 'accounts', 'and', 'co', 'company', 'ltd', 'limited', 'm/s', 'ms', 'the', 'of', 'mr', 'mrs', 'sri', 'shri', 'bros', 'brothers', 'sons', 'traders', 'pvt', 'private',
  'stores', 'store', 'mart', 'agency', 'agencies', 'enterprises', 'electronics', 'electricals', 'garments', 'stationers', 'mills', 'works', 'industries', 'corporation', 'corp', 'llp']);
function canon(s){
  s = String(s).toLowerCase().replace(/&/g, ' and ').replace(/[’']s\b/g, '').replace(/[.,;:()\[\]"'’]/g, ' ').replace(/\s+/g, ' ').trim();
  s = s.split(' ').filter(w => w && !STOP.has(w)).join(' ');
  if (/ capital$/.test(s) || s === 'capital') return 'capital';
  for (const a of ACC){ if (canonRaw(a.n) === s || a.syn.some(x => canonRaw(x) === s)) return canonRaw(a.n); }
  return s;
}
function canonRaw(s){ return String(s).toLowerCase().replace(/&/g, ' and ').replace(/[’']s\b/g, '').replace(/[.,;:()\[\]"'’]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(w => w && !STOP.has(w)).join(' '); }
const accFind = name => ACC.find(a => canonRaw(a.n) === canon(name)) || null;
const isDrType = type => type === 'A' || type === 'E' || type === 'D';
const drcrModern = (type, inc) => isDrType(type) === !!inc ? 'Dr' : 'Cr';   // A/E/Drawings ↑ Dr; L/C/R ↑ Cr; decrease = opposite
const normalBal = type => isDrType(type) ? 'Debit' : 'Credit';
const mainType = m => m === 'D' ? 'C' : m;   // for classification answers drawings count as "Capital"
function tradRule(a, inc){
  if (a.t === 'nominal') return (a.m === 'E') === !!inc ? 'Debit all expenses and losses' : 'Credit all incomes and gains';
  if (a.t === 'real') return isDrType(a.m) === !!inc ? 'Debit what comes in' : 'Credit what goes out';
  return drcrModern(a.m, inc) === 'Dr' ? 'Debit the receiver' : 'Credit the giver';
}

/* ---------- checkers (return 'ok' | 'no' | 'blank' | 'close') ---------- */
/* "Cash Dr, Capital Cr" · "Dr Cash / Cr Capital" · "debit cash, credit capital" · "Cash a/c debited and capital credited" */
function parseDrCr(s){
  let t = String(s).toLowerCase().replace(/\ba\/cs?\b/g, ' ac ').replace(/[₹\d]+/g, ' ')   // "A/c" → stop word; amounts ignored
    .replace(/\bdebited\b|\bdebit\b|\bdr\b\.?/g, ' DR ').replace(/\bcredited\b|\bcredit\b|\bcr\b\.?/g, ' CR ').replace(/\bto\b/g, ' ').replace(/\s+/g, ' ').trim();
  if (!/DR|CR/.test(t)) return null;
  const parts = t.split(/(DR|CR)/); const out = {DR:[], CR:[]};
  const clean = x => x.replace(/[,;\/\n|→\-–—.]+/g, ' ').replace(/\s+/g, ' ').trim();
  const markerFirst = clean(parts[0]) === '';
  const names = chunk => chunk.split(/\s+(?:and|&|\+|plus)\s+|\s*,\s*/).map(x => canon(x.trim())).filter(Boolean);
  for (let i = 1; i < parts.length; i += 2){ const side = parts[i], chunk = clean(markerFirst ? parts[i + 1] || '' : parts[i - 1]); out[side].push(...names(chunk)); }
  if (!markerFirst && !out.CR.length){ const tail = clean(parts[parts.length - 1]); if (tail) out.CR.push(...names(tail)); }   // journal style: "Cash A/c Dr. To Capital A/c"
  return out;
}
const chkDrCr = (dr, cr) => v => { if (!String(v).trim()) return 'blank'; const u = parseDrCr(v); if (!u) return 'no';
  const same = (a, b) => a.length === b.length && b.every(x => a.includes(x)); const D = dr.map(canon), C = cr.map(canon);
  if (same(u.DR, D) && same(u.CR, C)) return 'ok';
  if (same(u.DR, C) && same(u.CR, D)) return 'no';
  return 'no'; };
/* classification: "asset; real (tangible)" / "liability – representative personal" */
const chkClass = (m, t) => v => { const s = String(v).toLowerCase(); if (!s.trim()) return 'blank';
  const mm = /asset/.test(s) ? 'A' : /liabilit/.test(s) ? 'L' : /capital|drawing/.test(s) ? 'C' : /revenue|income|gain/.test(s) ? 'R' : /expense|loss/.test(s) ? 'E' : null;
  const tt = /personal/.test(s) ? 'personal' : /real/.test(s) ? 'real' : /nominal/.test(s) ? 'nominal' : null;
  if (mm === mainType(m) && tt === t) return 'ok'; if (mm === mainType(m) || tt === t) return 'close'; return 'no'; };
/* one of several accepted words/phrases (substring, case-insensitive); reject if a listed "bad" word appears */
const chkWords = (good, bad = []) => v => { const s = String(v).toLowerCase().trim(); if (!s) return 'blank'; if (bad.some(b => s.includes(b.toLowerCase()))) return 'no'; return good.some(g => s.includes(g.toLowerCase())) ? 'ok' : 'no'; };
/* money answers: absolute tolerance ₹0.5 when the answer is ≥ 1000 (students round to the rupee) */
const chkMoney = ans => v => { const u = parseAns(v); if (!isFinite(u)) return 'blank'; if (Math.abs(u - ans) <= (Math.abs(ans) >= 1000 ? 0.5 : 0.006)) return 'ok'; return Math.abs(u - ans) / Math.max(Math.abs(ans), 1) <= 0.012 ? 'close' : 'no'; };

/* ---------- generic trainer: items = [question, answerIndex, why], opts = option labels; score + streak ---------- */
const DRILLS = {};
function mkDrill(box, items, opts, o = {}){
  const D = DRILLS[box] = {items:shuffle(items.map((_, k) => k)), i:0, right:0, done:0, streak:0, best:store.get(LAB.id + ':drill:' + box, 0)};
  const render = () => { const el = $('#' + box); if (!el) return;
    if (D.i >= D.items.length){ D.best = Math.max(D.best, D.right); store.set(LAB.id + ':drill:' + box, D.best); el.innerHTML = `<div class="big-idea"><b>Done: ${D.right}/${D.done}</b> · best ${D.best}/${items.length}. ${D.right === D.done ? 'Perfect! 🎉' : 'Read the explanations you missed and go again.'}</div><div class="actions"><button class="btn primary" data-again="${box}">Play again</button></div>`; $(`[data-again="${box}"]`).onclick = () => mkDrill(box, items, opts, o); return; }
    const it = items[D.items[D.i]], OPTS = it[3] || opts, order = (o.shuffleOpts || it[3]) ? shuffle(OPTS.map((_, k) => k)) : OPTS.map((_, k) => k);   // it[3]: per-question options
    el.innerHTML = `<div class="drill"><div class="actions"><span class="badge">${D.i + 1} / ${items.length}</span><span class="badge ok">Correct: ${D.right}</span><span class="badge big">Streak: ${D.streak}</span>${D.best ? `<span class="badge ghost">Best ${D.best}</span>` : ''}</div><div class="q">${typeof it[0] === 'function' ? it[0]() : it[0]}</div><div class="actions ${it[3] ? 'stack' : ''}">${order.map(k => `<button class="btn po" data-k="${k}">${OPTS[k]}</button>`).join('')}</div><div class="why" id="${box}Why"></div></div>`;
    $$('.po', el).forEach(b => b.onclick = () => { if ($('#' + box + 'Why').innerHTML) return; const k = +b.dataset.k, a = it[1]; D.done++;
      if (k === a){ D.right++; D.streak++; b.classList.add('sel'); } else { D.streak = 0; b.classList.add('bad'); $(`.po[data-k="${a}"]`, el).classList.add('sel'); }
      $('#' + box + 'Why').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's "${OPTS[a]}".`}</b> ${it[2]}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="${box}Next">Next</button></div>`;
      $('#' + box + 'Next').onclick = () => { D.i++; render(); }; }); };
  render();
}
/* reveal-table helper: cells with class "hid" show on click of [data-reveal] */
document.addEventListener('click', e => { const b = e.target.closest('[data-reveal]'); if (!b) return; const tbl = b.closest('.panel') || document; const hid = $$('.hid', tbl); if (b.dataset.reveal === 'all') hid.forEach(x => x.classList.remove('hid')); else { const h = hid[0]; if (h) h.classList.remove('hid'); } });

/* ---------- journal-entry parser & matcher (lab 2 onwards) ----------
   text form, one line per account: "Purchases A/c Dr 54000; To Kapoor & Sons 54000" (separators ; newline or /)
   expected E = [{acc:'Cash A/c|Cash', side:'DR'|'CR', amt}] — '|' lists accepted alternative names */
function parseEntry(s){
  const lines = String(s).split(/\n|;|\s\/\s/).map(x => x.trim()).filter(Boolean); if (!lines.length) return null;
  return lines.map(raw => { let t = ' ' + raw.toLowerCase().replace(/\ba\/cs?\b/g, ' ac ') + ' '; let side = null;
    if (/\b(dr|debit|debited)\b/.test(t)) side = 'DR'; else if (/^\s*to\b/.test(t) || /\b(cr|credit|credited)\b/.test(t)) side = 'CR';
    const nums = t.match(/₹?\s*\d[\d,]*(\.\d+)?/g); const amt = nums ? parseAns(nums[nums.length - 1]) : NaN;
    t = t.replace(/₹?\s*\d[\d,]*(\.\d+)?/g, ' ').replace(/\b(dr|debit|debited|cr|credit|credited|to|being)\b/g, ' ').replace(/[.:\-–—]/g, ' ');
    return {acc:canon(t), side, amt, raw}; });
}
const accAlts = a => String(a).split('|').map(canon);
function matchEntry(U, E){ const used = new Set();
  const res = U.map(u => { const i = E.findIndex((e, k) => !used.has(k) && accAlts(e.acc).includes(u.acc)); if (i < 0) return {u, st:'extra'}; used.add(i); const e = E[i];
    if (u.side !== e.side) return {u, e, st:'side'}; if (!isFinite(u.amt) || Math.abs(u.amt - e.amt) > 0.5) return {u, e, st:'amt'}; return {u, e, st:'ok'}; });
  const missing = E.filter((e, k) => !used.has(k)); return {res, missing, ok:missing.length === 0 && res.every(r => r.st === 'ok')}; }
const chkEntry = E => v => { if (!String(v).trim()) return 'blank'; const U = parseEntry(v); if (!U) return 'no'; return matchEntry(U, E).ok ? 'ok' : 'no'; };
const entryLines = (dr, cr) => dr.map(([a, v]) => ({acc:a, side:'DR', amt:v})).concat(cr.map(([a, v]) => ({acc:a, side:'CR', amt:v})));
const firstName = a => String(a).split('|')[0];
const entryText = (dr, cr) => `${dr.map(([a, v]) => `${firstName(a)} Dr ${fmt(v, 0)}`).join('; ')}; ${cr.map(([a, v]) => `To ${firstName(a)} ${fmt(v, 0)}`).join('; ')}`;
/* journal-entry grid widget */
const jgRowHTML = () => `<input class="jg-acc" list="accList" placeholder="e.g. Purchases A/c or Ravi" autocomplete="off"><select class="jg-side"><option value="">Dr/Cr</option><option value="DR">Dr</option><option value="CR">Cr (To)</option></select><input class="jg-amt" type="number" min="0" step="1" placeholder="0">`;
function jgrid(id, n = 3){ return `<div class="jg" id="${id}"><div class="jg-head"><span>Account</span><span>Dr / Cr</span><span>Amount (₹)</span></div>${Array.from({length:n}, () => `<div class="jg-row">${jgRowHTML()}</div>`).join('')}<div class="actions"><button class="btn small" data-jg-add="${id}">+ line</button></div></div>`; }
function jgRead(id){ return $$('.jg-row', $('#' + id)).map(r => ({acc:canon($('.jg-acc', r).value), side:$('.jg-side', r).value || null, amt:+$('.jg-amt', r).value, raw:$('.jg-acc', r).value})).filter(r => r.raw.trim() || r.amt); }
document.addEventListener('click', e => { const b = e.target.closest('[data-jg-add]'); if (!b) return; const row = document.createElement('div'); row.className = 'jg-row'; row.innerHTML = jgRowHTML(); b.closest('.jg').insertBefore(row, b.closest('.actions')); });
const accDatalist = extra => `<datalist id="accList">${[...new Set(ACC.map(a => a.n + (a.t === 'personal' && a.ts === 'natural' && !/^(Capital|Drawings|Debtors|Creditors)$/.test(a.n) ? '' : ' A/c')).concat(extra || []))].map(x => `<option value="${x}">`).join('')}</datalist>`;

/* ---------- GST helpers ---------- */
/* gstCalc: list price, trade discount %, freight/packing charged in the invoice, rate %, inter-state?, inclusive? (the amount includes GST) */
function gstCalc({list, td = 0, freight = 0, rate = 18, inter = false, inclusive = false}){
  let taxable = list - list * td / 100 + freight; if (inclusive) taxable = taxable * 100 / (100 + rate);
  const gst = taxable * rate / 100, r = {taxable, gst, total:taxable + gst, rate, inter}; if (inter) r.igst = gst; else { r.cgst = gst / 2; r.sgst = gst / 2; } return r;
}
/* ITC set-off in the textbook order: IGST credit → O.IGST → O.CGST → O.SGST; CGST credit → O.CGST → O.IGST; SGST credit → O.SGST → O.IGST (never CGST ↔ SGST) */
function setoff(c){
  const I = {I:c.iI || 0, C:c.iC || 0, S:c.iS || 0}, O = {I:c.oI || 0, C:c.oC || 0, S:c.oS || 0}, steps = [], ent = [], nm = {I:'IGST', C:'CGST', S:'SGST'};
  const use = (from, to) => { const x = Math.min(I[from], O[to]); if (x > 0){ I[from] -= x; O[to] -= x; steps.push({from, to, x, creditLeft:I[from], liabLeft:O[to]}); ent.push([from, to, x]); } };
  use('I', 'I'); use('I', 'C'); use('I', 'S'); use('C', 'C'); use('C', 'I'); use('S', 'S'); use('S', 'I');
  const pay = {I:O.I, C:O.C, S:O.S}, cf = {I:I.I, C:I.C, S:I.S}, entries = [];
  ['I', 'C', 'S'].forEach(from => { const g = ent.filter(e => e[0] === from); if (g.length) entries.push({dr:g.map(e => [`Output ${nm[e[1]]} A/c`, e[2]]), cr:[[`Input ${nm[from]} A/c`, g.reduce((s, e) => s + e[2], 0)]], nar:`Being Input ${nm[from]} set off against ${g.map(e => 'Output ' + nm[e[1]]).join(', then ')}`}); });
  const payLines = ['I', 'C', 'S'].filter(k => pay[k] > 0).map(k => [`Output ${nm[k]} A/c`, pay[k]]); if (payLines.length) entries.push({dr:payLines, cr:[['Bank A/c', payLines.reduce((s, l) => s + l[1], 0)]], nar:'Being balance GST paid to the Government'});
  return {steps, pay, cf, entries, cash:pay.I + pay.C + pay.S, nm};
}

/* ---------- ledger engine (lab 3 onwards): post journal entries → T-accounts → balances → trial balance ---------- */
const nameOf = a => firstName(a).replace(/\s+A\/c$/i, '');          // 'Cash A/c' → 'Cash' (account title)
const withAc = a => { const n = nameOf(a); const acc = accFind(n); return acc && !(acc.t === 'personal' && acc.ts === 'natural' && !/^(Capital|Drawings|Debtors|Creditors)$/.test(acc.n)) ? n + ' A/c' : n; };
class Ledger {
  constructor(){ this.acc = {}; this.order = []; }
  get(n){ const k = nameOf(n); if (!this.acc[k]){ this.acc[k] = {name:k, L:[], R:[]}; this.order.push(k); } return this.acc[k]; }
  open(n, amt, side, date){ const a = this.get(n); (side === 'DR' ? a.L : a.R).push([`${side === 'DR' ? 'To' : 'By'} Balance b/d`, amt, date || '']); }
  /* e = {date, dr:[[name, amt]], cr:[[name, amt]]}; one-to-many: the single account gets a line per opposite account; many-to-many: 'Sundries' */
  /* what one line of entry e looks like in its own account: [[particulars, amt]…] */
  static lines(e, side, own){ const others = (side === 'DR' ? e.cr : e.dr).map(([a, v]) => [nameOf(a), v]), pre = side === 'DR' ? 'To' : 'By';
    if (others.length === 1) return [[`${pre} ${withAc(others[0][0])}`, own]]; if (own === others.reduce((s, o) => s + o[1], 0)) return others.map(o => [`${pre} ${withAc(o[0])}`, o[1]]); return [[`${pre} Sundries`, own]]; }
  postLine(e, side, acc, own){ const a = this.get(acc), arr = side === 'DR' ? a.L : a.R; Ledger.lines(e, side, own).forEach(([p, v]) => arr.push([p, v, e.date])); }
  post(e){ e.dr.forEach(([a, v]) => this.postLine(e, 'DR', a, v)); e.cr.forEach(([a, v]) => this.postLine(e, 'CR', a, v)); }
  postAll(list){ list.forEach(e => this.post(e)); return this; }
  static title(k){ const w = withAc(k); return w.endsWith(' A/c') ? w.replace(' A/c', ' Account') : `${k}'s Account`; }
  bal(n){ const a = this.get(n), dr = a.L.reduce((s, x) => s + x[1], 0), cr = a.R.reduce((s, x) => s + x[1], 0); return {dr, cr, bal:Math.abs(dr - cr), side:dr > cr ? 'DR' : cr > dr ? 'CR' : null}; }
  tb(){ return this.order.map(k => { const b = this.bal(k); return {name:withAc(k), dr:b.side === 'DR' ? b.bal : 0, cr:b.side === 'CR' ? b.bal : 0}; }).filter(r => r.dr || r.cr); }
  render(n, o = {}){ const a = this.get(n), b = this.bal(n); return tacc(Ledger.title(a.name), a.L, a.R, Object.assign({bal:!!b.side, total:true}, o)); }
  renderAll(o = {}){ return `<div class="grid2">${this.order.map(k => this.render(k, o)).join('')}</div>`; }
}
/* trial balance table (balance method); rows = [{name, dr, cr}]; o.capital = true → Capital inserted as the balancing figure */
function tbTable(rows, title, o = {}){
  let R = rows.slice(); const tdr = R.reduce((s, r) => s + (r.dr || 0), 0), tcr = R.reduce((s, r) => s + (r.cr || 0), 0);
  if (o.capital){ const c = tdr - tcr; R = [{name:'Capital <i>(balancing figure)</i>', dr:c < 0 ? -c : 0, cr:c > 0 ? c : 0}].concat(R); }
  const TD = R.reduce((s, r) => s + (r.dr || 0), 0), TC = R.reduce((s, r) => s + (r.cr || 0), 0);
  return `<div class="tablewrap"><table class="jt tb"><caption>${title}</caption><thead><tr><th>S.No.</th><th class="txt">Name of Account</th><th>L.F.</th><th>Dr. Balance (₹)</th><th>Cr. Balance (₹)</th></tr></thead><tbody>${R.map((r, i) => `<tr${r.cls ? ` class="${r.cls}"` : ''}><td>${i + 1}.</td><td class="txt">${r.name}</td><td></td><td class="amt">${r.dr ? amt0(r.dr) : ''}</td><td class="amt">${r.cr ? amt0(r.cr) : ''}</td></tr>`).join('')}<tr class="total"><td></td><td class="txt">Total</td><td></td><td class="amt">${amt0(TD)}</td><td class="amt">${amt0(TC)}</td></tr></tbody></table></div>${o.note !== false ? `<p class="${Math.abs(TD - TC) < 0.5 ? 'tip' : 'trap'}" style="margin-top:6px">${Math.abs(TD - TC) < 0.5 ? `✔ Totals agree at ${INR(TD)} — posting is arithmetically accurate.` : `✘ Totals differ by ${INR(Math.abs(TD - TC))} (Dr ${INR(TD)} vs Cr ${INR(TC)}).`}</p>` : ''}`;
}

/* ---------- cash book renderer (lab 4 onwards): single or double column ----------
   L, R = [{date, part, lf, cash, bank}] ; o.cols = 1 | 2 ; o.bal = true adds Balance c/d (cash always Dr; bank may be overdraft) with o.cd/o.bd dates */
function cashBook(title, L, R, o = {}){
  const two = (o.cols || 2) === 2, sum = (a, k) => a.reduce((s, x) => s + (+x[k] || 0), 0);
  L = L.slice(); R = R.slice(); let bd = [];
  if (o.bal){ const dc = sum(L, 'cash') - sum(R, 'cash'); if (dc > 0){ R.push({date:o.cd || '', part:'By Balance c/d', cash:dc}); bd.push({side:'L', part:'To Balance b/d', cash:dc}); } else if (dc < 0){ L.push({date:o.cd || '', part:'To Balance c/d <span class="dn">(cash cannot be negative — error!)</span>', cash:-dc}); }
    if (two){ const db = sum(L, 'bank') - sum(R, 'bank'); if (db > 0){ R.push({date:o.cd || '', part:'By Balance c/d', bank:db}); bd.push({side:'L', part:'To Balance b/d', bank:db}); } else if (db < 0){ L.push({date:o.cd || '', part:'To Balance c/d (overdraft)', bank:-db}); bd.push({side:'R', part:'By Balance b/d (overdraft)', bank:-db}); } } }
  const tl = {cash:sum(L, 'cash'), bank:sum(L, 'bank')}, tr = {cash:sum(R, 'cash'), bank:sum(R, 'bank')}, n = Math.max(L.length, R.length);
  const half = (x, mid) => `<td class="d${mid ? ' mid' : ''}">${x ? x.date || '' : ''}</td><td class="p">${x ? x.part : ''}</td><td class="lf">${x ? x.lf || '' : ''}</td><td class="amt">${x && x.cash != null ? amt0(x.cash) : ''}</td>${two ? `<td class="amt">${x && x.bank != null ? amt0(x.bank) : ''}</td>` : ''}`;
  let rows = ''; for (let i = 0; i < n; i++) rows += `<tr>${half(L[i], false)}${half(R[i], true)}</tr>`;
  const tot = (t, mid) => `<td${mid ? ' class="mid"' : ''}></td><td></td><td></td><td class="amt">${amt0(t.cash)}</td>${two ? `<td class="amt">${amt0(t.bank)}</td>` : ''}`;
  rows += `<tr class="total">${tot(tl, false)}${tot(tr, true)}</tr>`;
  const bdL = bd.filter(b => b.side === 'L'), bdR = bd.filter(b => b.side === 'R');
  if (bd.length){ const mk = arr => arr.length ? {date:o.bd || '', part:arr[0].part, cash:arr.find(b => b.cash != null)?.cash, bank:arr.find(b => b.bank != null)?.bank} : null; rows += `<tr>${half(mk(bdL), false)}${half(mk(bdR), true)}</tr>`; }
  const th = (lbl, mid) => `<th class="txt${mid ? ' mid' : ''}">Date</th><th class="txt">${lbl}</th><th>L.F.</th><th>${two ? 'Cash ₹' : 'Amount ₹'}</th>${two ? '<th>Bank ₹</th>' : ''}`;
  return `<div class="tacc-wrap"><div class="drcr"><span>Dr.</span><span>${title}</span><span>Cr.</span></div><div class="tablewrap"><table class="tacc cb"><thead><tr>${th('Receipts', false)}${th('Payments', true)}</tr></thead><tbody>${rows}</tbody></table></div></div>`;
}

/* ---------- final accounts engine (moved from lab 8; used by lab 8 and the Project Companion) ---------- */
const r2 = x => Math.round(x * 100) / 100;
/* ---------- final accounts engine ----------
   TB item: [name, amount, cls]  cls: os pur sret pret sales dexp iexp inc fa ca debtors cap drw bd pdd loan cstock(in TB) liab inv
   Adjustment: {t:'cstock'|'out'|'pre'|'acc'|'adv'|'dep'|'intloan'|'fbd'|'pdd'|'pdisc'|'fire'|'own'|'samples'|'intcap'|'intdrw'|'mgr', ...} */
function fin(TB, ADJ){
  const get = (cls, nm) => TB.filter(x => x[2] === cls && (!nm || x[0] === nm)), one = (cls, nm) => { const r = get(cls, nm)[0]; return r ? r[1] : 0; };
  const L = {tdr:[], tcr:[], pdr:[], pcr:[], liab:[], assets:[]}, WN = [];
  const line = (p, amt, inner) => ({p, amt:r2(amt), inner:inner || []});
  const isDirect = nm => get('dexp', nm).length > 0 || get('os', nm).length > 0;
  /* Trading debit */
  L.tdr.push(line('To Opening Stock', one('os')));
  const pur = get('pur')[0]; let purI = [], purAmt = pur ? pur[1] : 0; if (pur){ if (one('pret')){ purI.push(['', purAmt], ['Less: Purchases Return', -one('pret')]); purAmt -= one('pret'); } }
  ADJ.filter(a => a.t === 'own' || a.t === 'samples').forEach(a => { if (!purI.length) purI.push(['', purAmt]); purI.push([`Less: ${a.t === 'own' ? 'Goods for personal use' : 'Goods for ' + (a.as === 'Advertisement' ? 'free samples' : a.as.toLowerCase())}`, -a.amt]); purAmt -= a.amt; });
  L.tdr.push(line(pur && pur[0] === 'Adjusted Purchases' ? 'To Adjusted Purchases' : 'To Purchases', purAmt, purI));
  const expLine = (x, side) => { const nm = x[0]; let amt = x[1]; const inner = []; ADJ.forEach(a => { if (a.item !== nm) return; if (a.t === 'out'){ if (!inner.length) inner.push(['', amt]); inner.push([`Add: Outstanding${a.note ? ' (' + a.note + ')' : ''}`, a.amt]); amt += a.amt; L.liab.push(line(`Outstanding ${nm}`, a.amt)); WN.push(`${nm} outstanding ${fmt(a.amt, 0)}${a.note ? ' — ' + a.note : ''}`); } if (a.t === 'pre'){ if (!inner.length) inner.push(['', amt]); inner.push([`Less: Prepaid${a.note ? ' (' + a.note + ')' : ''}`, -a.amt]); amt -= a.amt; L.assets.push(line(`Prepaid ${nm}`, a.amt)); WN.push(`${nm} prepaid ${fmt(a.amt, 0)}${a.note ? ' — ' + a.note : ''}`); } });
    return line(`To ${nm}`, amt, inner); };
  get('dexp').forEach(x => L.tdr.push(expLine(x)));
  /* Trading credit */
  const sales = one('sales'), sret = one('sret'); L.tcr.push(line('By Sales', sales - sret, sret ? [['', sales], ['Less: Sales Return', -sret]] : []));
  ADJ.filter(a => a.t === 'fire').forEach(a => L.tcr.push(line('By Loss of Goods by Fire', a.cost)));
  const cs = ADJ.find(a => a.t === 'cstock'); if (cs) L.tcr.push(line('By Closing Stock', cs.amt)); if (one('cstock')) L.assets.push(line('Closing Stock', one('cstock')));
  const sum = A => A.reduce((s, l) => s + l.amt, 0); const gp = r2(sum(L.tcr) - sum(L.tdr));
  /* P&L */
  if (gp >= 0) L.pcr.push(line('By Gross Profit b/d', gp)); else L.pdr.push(line('To Gross Loss b/d', -gp));
  get('iexp').forEach(x => L.pdr.push(expLine(x)));
  ADJ.filter(a => a.t === 'samples').forEach(a => { const ex = L.pdr.find(l => l.p === 'To ' + a.as); if (ex){ if (!ex.inner.length) ex.inner.push(['', ex.amt]); ex.inner.push([`Add: Free samples`, a.amt]); ex.amt = r2(ex.amt + a.amt); } else L.pdr.push(line(`To ${a.as} (goods)`, a.amt)); });
  ADJ.filter(a => a.t === 'intloan').forEach(a => { const paid = one('iexp', 'Interest on Loan'); const ex = L.pdr.find(l => l.p === 'To Interest on Loan'); const out = r2(a.due - paid); WN.push(`Interest on loan due ${a.note} = ${fmt(a.due, 0)}; paid ${fmt(paid, 0)} → outstanding ${fmt(out, 0)}`); if (ex){ ex.inner = [['', paid], ['Add: Outstanding', out]]; ex.amt = a.due; } else L.pdr.push(line('To Interest on Loan', a.due)); a._out = out; });
  /* bad debts & provisions */
  const bdTB = one('bd'), fbd = ADJ.filter(a => a.t === 'fbd').reduce((s, a) => s + a.amt, 0), oldP = one('pdd'); let debt = one('debtors'); const debtI = []; if (fbd){ debtI.push(['', debt], ['Less: Further Bad Debts', -fbd]); debt -= fbd; }
  const pddA = ADJ.find(a => a.t === 'pdd'); let newP = 0; if (pddA){ newP = r2(debt * pddA.pct / 100); WN.push(`New provision for doubtful debts = ${pddA.pct}% × ${fmt(debt, 0)} = ${fmt(newP, 0)}`); }
  const bdLine = L.pdr.find(l => l.p === 'To Bad Debts'); if (bdLine) L.pdr.splice(L.pdr.indexOf(bdLine), 1);
  if (bdTB || fbd || pddA || oldP){ const charge = r2(bdTB + fbd + newP - oldP);
    if (charge >= 0){ const inner = []; if (fbd || newP || oldP){ inner.push(['', bdTB]); if (fbd) inner.push(['Add: Further Bad Debts', fbd]); if (newP) inner.push([`Add: New Provision (${pddA.pct}%)`, newP]); if (oldP){ inner.push(['', bdTB + fbd + newP]); inner.push(['Less: Old Provision', -oldP]); } } L.pdr.push(line('To Bad Debts', charge, inner)); if (oldP) WN.push(`Bad debts charge = ${fmt(bdTB, 0)} + ${fmt(fbd, 0)} + ${fmt(newP, 0)} − ${fmt(oldP, 0)} = ${fmt(charge, 0)}`); }
    else { L.pcr.push(line('By Provision for Doubtful Debts (old)', -charge, [['', oldP], ...(bdTB ? [['Less: Bad Debts', -bdTB]] : []), ...(fbd ? [['Less: Further Bad Debts', -fbd]] : []), ...(newP ? [[`Less: New Provision (${pddA.pct}%)`, -newP]] : [])])); WN.push(`Required ${fmt(bdTB + fbd + newP, 0)} < old provision ${fmt(oldP, 0)} → excess ${fmt(-charge, 0)} credited to P&L`); } }
  if (newP){ if (!debtI.length) debtI.push(['', debt]); debtI.push(['Less: Provision for Doubtful Debts', -newP]); debt = r2(debt - newP); }
  const pdisc = ADJ.find(a => a.t === 'pdisc'); if (pdisc){ const d = r2(debt * pdisc.pct / 100); WN.push(`Provision for discount = ${pdisc.pct}% × good debtors ${fmt(debt, 0)} = ${fmt(d, 0)}`); L.pdr.push(line('To Provision for Discount on Debtors', d)); if (!debtI.length) debtI.push(['', debt]); debtI.push(['Less: Provision for Discount', -d]); debt = r2(debt - d); }
  /* depreciation */
  const deps = ADJ.filter(a => a.t === 'dep'); const depVals = {}; deps.forEach(a => { const cost = one('fa', a.item); let d; if (a.add){ d = r2((cost - a.add.amt) * a.rate / 100 + a.add.amt * a.rate / 100 * a.add.months / 12); WN.push(`Depreciation on ${a.item} = ${fmt(cost - a.add.amt, 0)} × ${a.rate}% + ${fmt(a.add.amt, 0)} × ${a.rate}% × ${a.add.months}/12 = ${fmt(d, 0)}`); } else { d = r2(cost * a.rate / 100); WN.push(`Depreciation on ${a.item} = ${fmt(cost, 0)} × ${a.rate}% = ${fmt(d, 0)}`); } depVals[a.item] = d; });
  if (deps.length) L.pdr.push(line('To Depreciation', Object.values(depVals).reduce((s, v) => s + v, 0), deps.length > 1 ? deps.map(a => [a.item, depVals[a.item]]) : []));
  /* fire loss */
  ADJ.filter(a => a.t === 'fire').forEach(a => { const loss = a.cost - a.claim; if (loss > 0) L.pdr.push(line('To Loss by Fire', loss, a.claim ? [['', a.cost], ['Less: Claim admitted', -a.claim]] : [])); if (a.claim) L.assets.push(line('Insurance Claim Receivable', a.claim)); WN.push(`Loss by fire: cost ${fmt(a.cost, 0)} credited to Trading; claim ${fmt(a.claim, 0)} is an asset; uninsured ${fmt(loss, 0)} to P&L`); });
  /* interest on capital / drawings */
  const cap0 = one('cap'); let capAdd = [], drw = one('drw');
  const ic = ADJ.find(a => a.t === 'intcap'); let icAmt = 0; if (ic){ icAmt = ic.amt != null ? ic.amt : r2(cap0 * ic.pct / 100); L.pdr.push(line('To Interest on Capital', icAmt)); WN.push(`Interest on capital = ${fmt(cap0, 0)} × ${ic.pct}% = ${fmt(icAmt, 0)}`); }
  const idw = ADJ.find(a => a.t === 'intdrw'); if (idw) L.pcr.push(line('By Interest on Drawings', idw.amt));
  /* incomes */
  get('inc').forEach(x => { let amt = x[1]; const inner = []; ADJ.forEach(a => { if (a.item !== x[0]) return; if (a.t === 'acc'){ if (!inner.length) inner.push(['', amt]); inner.push(['Add: Accrued', a.amt]); amt += a.amt; L.assets.push(line(`Accrued ${x[0]}`, a.amt)); WN.push(`${x[0]} accrued ${fmt(a.amt, 0)}${a.note ? ' — ' + a.note : ''}`); } if (a.t === 'adv'){ if (!inner.length) inner.push(['', amt]); inner.push(['Less: Received in Advance', -a.amt]); amt -= a.amt; L.liab.push(line(`${x[0]} in Advance`, a.amt)); } }); L.pcr.push(line(`By ${x[0]}`, amt, inner)); });
  /* manager's commission last */
  const npBefore = r2(sum(L.pcr) - sum(L.pdr)); const mg = ADJ.find(a => a.t === 'mgr'); let mgA = 0; if (mg){ mgA = mg.basis === 'after' ? r2(npBefore * mg.pct / (100 + mg.pct)) : r2(npBefore * mg.pct / 100); L.pdr.push(line(`To Manager's Commission`, mgA)); L.liab.push(line(`Manager's Commission Outstanding`, mgA)); WN.push(`Manager's commission = ${fmt(npBefore, 0)} × ${mg.pct}/${mg.basis === 'after' ? 100 + mg.pct : 100} = ${fmt(mgA, 0)} (${mg.basis} charging)`); }
  const np = r2(npBefore - mgA); if (np >= 0) L.pdr.push(line('To Net Profit (transferred to Capital A/c)', np)); else L.pcr.push(line('By Net Loss (transferred to Capital A/c)', -np));
  /* balance sheet */
  const ownG = ADJ.filter(a => a.t === 'own').reduce((s, a) => s + a.amt, 0); const drwTot = drw + ownG;
  const capI = [['', cap0]]; if (icAmt) capI.push(['Add: Interest on Capital', icAmt]); capI.push([np >= 0 ? 'Add: Net Profit' : 'Less: Net Loss', np]); if (drwTot || idw){ capI.push(['', cap0 + icAmt + np]); if (drwTot) capI.push([`Less: Drawings${ownG ? ' (' + fmt(drw, 0) + ' + ' + fmt(ownG, 0) + ')' : ''}`, -drwTot]); if (idw) capI.push(['Less: Interest on Drawings', -idw.amt]); }
  const capClose = r2(cap0 + icAmt + np - drwTot - (idw ? idw.amt : 0)); L.liab.unshift(line('Capital', capClose, capI));
  get('loan').forEach(x => { const il = ADJ.find(a => a.t === 'intloan' && a.item === x[0]); L.liab.push(line(x[0], x[1] + (il ? il._out : 0), il ? [['', x[1]], ['Add: Interest Outstanding', il._out]] : [])); });
  get('liab').forEach(x => L.liab.push(line(x[0], x[1])));
  const outs = L.liab.filter(l => /^Outstanding /.test(l.p)); if (outs.length > 1){ outs.forEach(l => L.liab.splice(L.liab.indexOf(l), 1)); L.liab.push(line('Outstanding Expenses', outs.reduce((s, l) => s + l.amt, 0), outs.map(l => [l.p.replace('Outstanding ', ''), l.amt]))); }
  const assets = []; get('fa').forEach(x => assets.push(line(x[0], x[1] - (depVals[x[0]] || 0), depVals[x[0]] ? [['', x[1]], ['Less: Depreciation', -depVals[x[0]]]] : [])));
  get('inv').forEach(x => assets.push(line(x[0], x[1]))); if (cs) assets.push(line('Closing Stock', cs.amt)); const csTB = L.assets.find(l => l.p === 'Closing Stock'); if (csTB){ assets.push(csTB); L.assets.splice(L.assets.indexOf(csTB), 1); }
  if (get('debtors').length) assets.push(line('Debtors', debt, debtI)); get('ca').forEach(x => assets.push(line(x[0], x[1])));
  const extra = L.assets; const cashIdx = assets.findIndex(l => /^Cash/.test(l.p)); assets.splice(cashIdx < 0 ? assets.length : cashIdx, 0, ...extra); L.assets = assets;
  return {L, gp, np, npBefore, mgA, capClose, bsTotal:r2(sum(L.liab)), bsA:r2(sum(L.assets)), debtNet:debt, newP, depVals, WN, tdr:sum(L.tdr), tcr:sum(L.tcr), plTot:sum(L.pdr)}; }
/* three-column T renderer */
function sideRows(lines){ const rows = []; lines.forEach(l => { if (!l.inner.length){ rows.push([l.p, '', amt0(l.amt)]); return; } l.inner.forEach((x, i) => { const last = i === l.inner.length - 1; rows.push([i === 0 ? l.p + (x[0] ? '<br>&nbsp;&nbsp;' + x[0] : '') : '&nbsp;&nbsp;' + x[0], amt0(Math.abs(x[1])), last ? amt0(l.amt) : '']); }); }); return rows; }
function tform(title, L, R, o = {}){ const a = sideRows(L), b = sideRows(R), n = Math.max(a.length, b.length), tl = L.reduce((s, l) => s + l.amt, 0), tr = R.reduce((s, l) => s + l.amt, 0);
  let rows = ''; for (let i = 0; i < n; i++){ const x = a[i] || ['', '', ''], y = b[i] || ['', '', '']; rows += `<tr><td class="p">${x[0]}</td><td class="amt in">${x[1]}</td><td class="amt">${x[2]}</td><td class="p mid">${y[0]}</td><td class="amt in">${y[1]}</td><td class="amt">${y[2]}</td></tr>`; }
  rows += `<tr class="total"><td></td><td></td><td class="amt">${amt0(tl)}</td><td class="mid"></td><td></td><td class="amt">${amt0(tr)}</td></tr>`;
  return `<div class="tacc-wrap"><div class="drcr"><span>${o.bs ? '' : 'Dr.'}</span><span>${title}</span><span>${o.bs ? '' : 'Cr.'}</span></div><div class="tablewrap"><table class="tacc fs"><thead><tr><th class="txt">${o.bs ? 'Liabilities' : 'Particulars'}</th><th>₹</th><th>₹</th><th class="txt mid">${o.bs ? 'Assets' : 'Particulars'}</th><th>₹</th><th>₹</th></tr></thead><tbody>${rows}</tbody></table></div></div>`; }
function renderFin(F, who, o = {}){ const yr = 'for the year ended 31st March, 2026'; const T = tform(`Trading Account of ${who} ${yr}`, [...F.L.tdr, ...(F.gp >= 0 ? [{p:'To Gross Profit c/d', amt:F.gp, inner:[]}] : [])], [...F.L.tcr, ...(F.gp < 0 ? [{p:'By Gross Loss c/d', amt:-F.gp, inner:[]}] : [])]);
  const P = tform(`Profit and Loss Account of ${who} ${yr}`, F.L.pdr, F.L.pcr), B = tform(`Balance Sheet of ${who} as at 31st March, 2026`, F.L.liab, F.L.assets, {bs:true});
  const W = F.WN.length ? `<details class="calc" open><summary>Working notes</summary><ol>${F.WN.map(w => `<li>${w}</li>`).join('')}</ol></details>` : '';
  return {T, P, B, W}; }

