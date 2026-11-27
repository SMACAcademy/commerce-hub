# Accounting Universe — design spec

Source brief: `docs/master-prompt.md` (the owner's master prompt, kept verbatim). This file records the decisions
taken when turning it into code. Approved plan: 2026-11-11.

## 1. Intent

A virtual business that the learner runs. Every screen reads the same books, so one transaction can be followed
from the business event to the equation, journal, ledger, trial balance, statements and the CEO view — and any
figure can be traced back to the transactions that produced it. Theory stays short; doing comes first.

Audiences, as content **packs** on one engine:
1. **Class 11** (CBSE 055, 2026-27): ABC Traders, a sole proprietorship. Built first.
2. **Class 12** (later): the same business grows into ABC & Co. (partnership) and ABC Ltd. (company); ratio
   analysis and cash flow from the CEO view. The 2026-27 syllabus is checked line by line before building it.
3. **General** (later): the same simulations in plain language, for anyone learning accountancy.

It runs inside the Study Hub and also as a **standalone app** (open `app/index.html`, or the single-file build).

## 2. Stack (matches the rest of the repository)

- Plain JavaScript, no framework, no build step needed to run. Classic `<script>` files work from `file://`,
  over the Study Hub server, and on any static host.
- `engine/` has **no DOM code**. Each file attaches to one global namespace `AU` (and to `module.exports` in Node),
  so the engine runs in the browser and in Node tests unchanged.
- `app/` is the user interface, `packs/` the learning content, `tests/` the automated tests.
- Colours and type: the kit tokens (`CBSE-11/Applied-Maths/Labs/src/kit.css`), light and dark.
- State is saved in `localStorage` (keys `au:*`).

## 3. Engine (the single source of truth)

**Money.** Integer paise everywhere (`AU.money`). No floating-point totals. Percentages use integer rounding
(half up). Display uses Indian digit grouping (1,31,000).

**Event store.** A business is its list of transactions plus a cursor. Every view is rebuilt by replaying the
first *cursor* transactions:
- Time Machine = replay the first *k*; Undo/Redo = move the cursor; a new transaction after Undo drops the redo tail.
- Undo/Redo are on every screen (header ↶ ↷, 2026-11-12). In a demo, `UI.undo` puts the undone transaction back at the front of the demo queue and `UI.redo`/`UI.demoNext` take it off again (same transaction id); `UI.demoRestart` = back to transaction 0 with everything queued.
- What-If = `fork()` (a copy of the list); nothing touches the real business until the learner applies it.
- Editing or deleting an old transaction replays everything after it; if a later transaction becomes impossible
  (for example cash would go below zero), the edit is refused with the reason.

**Transaction → journal.** Each action (`AU.actions`) turns its parameters into one balanced journal entry.
The engine rejects: amounts ≤ 0, debit ≠ credit, missing party for credit dealings, cash below zero, bank below
zero (unless the business allows an overdraft), repaying more loan than is owed, dates that go backwards.
Warnings (allowed, explained): paying a supplier more than is owed (the supplier becomes a debtor), receiving more
than a customer owes.

**Books.** `AU.books.build(transactions)` gives the journal, ledger (postings with "To/By" particulars, balances),
trial balance (balance method), equation, stock position, statements and KPIs. Every posting carries the journal
entry id and the transaction id; every statement line carries its source accounts. That is what makes drill-down
and forward tracing possible (`AU.trace`).

**Accounts.** A fixed chart (cash, bank, capital, drawings, purchases, sales, returns, fixed assets, loan,
direct and indirect expenses, other incomes) plus one personal account per customer or supplier, created when
first used. A personal account is a debtor when its balance is debit and a creditor when credit. Each account
also carries its traditional class (personal — natural/artificial; real; nominal) for the Debit & Credit Lab.

## 4. Accounting conventions (CBSE Class 11)

- **Goods use the periodic method**, as in the CBSE books: Purchases A/c and Sales A/c; goods are not costed sale
  by sale in the ledger. Closing stock is not in the trial balance; it enters the Trading A/c (credit) and the
  Balance Sheet (asset) at the period end.
- **Closing stock comes from either** a physical count entered by the learner (a "valuation" event, not a journal
  entry) **or** the cost records, when every goods movement carries its cost (purchases always do; sales and sales
  returns only if the learner gives the cost). If neither is available, or goods moved after the last count, the
  statements are **not produced** and the app says why — never a misleading gross loss.
- **Accounting equation**, two exact views:
  1. *Books view* (always available): Assets = Liabilities + Capital + Revenue − Expenses − Drawings, where
     purchases are part of expenses until stock is valued.
  2. *Stock view* (when closing stock is known): Assets incl. stock = Liabilities + Capital + Profit − Drawings.
- Revenue is not cash: a credit sale raises revenue and debtors, not cash. Purchases are not expenses of running
  the business; asset purchases are neither. Drawings reduce capital, never profit.
- Direct expenses (wages, carriage inwards, freight inwards) go to the Trading A/c; the rest to the P&L A/c.
- Balance Sheet: horizontal format, liabilities left, assets right, order of permanence (as in the Class 11 notes).
- Traditional classes follow the Class 11 notes (ch06): the Goods A/c is **real**, split into Purchases, Sales, Purchases
  Return and Sales Return; the Dr/Cr lab also accepts "nominal" for these four and says why (some books use it). Capital,
  Drawings, Bank and Bank Loan are personal. (Changed in Milestone 2: the engine had them as nominal.)
- The Equation Simulator shows the stock view whenever the goods on hand are known at cost (its practice business asks for the
  cost of every sale), otherwise the books view; a stock count is explained as a valuation, not a dealing.
- Trial balance errors never touch the real books: `AU.errors.apply(books, err)` copies the journal, makes one mistake at the
  journal, posting or trial-balance stage, re-posts with the same rule as `books.js` and rebuilds the trial balance. Each error
  type says whether the trial balance still agrees (`agrees`), and the tests prove the figures match that flag.
- Ledger folios (L.F.) are numbered in the order accounts are first used in the journal; the ledger shows J.F. (entry number).
- Balance Sheet lines carry `grp` (capital, ncl, cl, nca, ca) and `bs.groups` totals; the Trading A/c gives `netSales`, `cogs`,
  `directExp`; the P&L gives `otherIncome`, `indirectExp`; `ratios` gives GP % and NP % of net sales (2 decimals); `period` the dates.
- CEO charts use tokens `--ch1..--ch4` (blue, orange, green, purple), validated with the dataviz palette checker for light (#FFFFFF)
  and dark (#162027) surfaces; colour follows the meaning (owner green, outsiders and costs orange, money in blue).
- Demos (`packs/generator.js`, `AU.gen`): seeded (mulberry32) so a demo number always rebuilds the same demo; every move is
  checked by the engine before it is recorded; each topic lists required moves per level (recorded early, with the move that makes
  them possible) so its key concepts always appear; sales are sized from the goods on hand and the closing stock from cost of sales
  at a 25–40 % markup, so gross losses are rare but real. Demos load into a **demo copy** (`au:biz:demo`, `au:mode`); the learner's
  own business (`au:biz:class11`) is never touched. Cash flow statements are Class 12, not here.
- Trial Balance endless cases (`AU.gen.tbCase`): fresh books + one error placed where it fits its kind; a case is accepted only if
  the trial balance agrees exactly when the error type says it should. Hints cost a star each; showing the answer gives none.
- Rectification (`engine/rectify.js`, notes ch17): the 3-step method done exactly — rectify = what should have been recorded −
  what was recorded, account by account. If that does not balance, the error is one-sided: a note in the account before the trial
  balance, the Suspense A/c after it. Kinds follow NCERT (omission complete/partial, commission, principle, compensating); a
  reversed entry and a wrong amount in the journal are commission (two-sided). Answers are judged by their net effect on each
  account, so any correct form passes (a compensating pair as one entry or through Suspense). Effect on profit = credits less
  debits to Trading and P&L accounts. Stage 3 (next year, P&L Adjustment A/c) is not covered yet.
- Depreciation (`engine/depreciation.js`, notes ch15): year April–March; months from the date of purchase to 31 March and up to the
  date of sale (bought on the 1st → that month counts; sold on the last day → that month counts, on the 1st → not); SLM on original
  cost, WDV on the opening book value; depreciation to the date of sale before profit/loss; two methods of recording (asset account,
  Provision for Depreciation + Disposal A/c). The engine reproduces the four multi-year illustrations of the notes exactly.
  In the running business: `chargeDepreciation` (Depreciation Dr / Asset Cr) and `sellAsset` (direct method; Loss/Profit on Sale of
  Asset A/c) — these accounts are kept out of "Pay an expense" (`noCash`). Change of method is excluded from the syllabus.
- Provisions and reserves (`engine/provisions.js`, notes ch16): bad debts are transferred to the Provision for Doubtful Debts A/c
  and P&L is charged with bad debts + new provision − old provision (negative → excess written back, PDD Dr / P&L Cr), as in the
  notes; the rate is applied on debtors (as in the trial balance) after deducting further bad debts; the new provision is carried
  forward. Secret reserve = profit hidden by each method (shown − proper; stock proper − shown). Reserves are appropriations: only
  out of a profit. The engine reproduces Illustrations 1–4 and MCQ 6 of the notes. In the running business: `writeOffBadDebt`
  (Bad Debts Dr / debtor Cr, never more than owed) and `recoverBadDebt` (Cash/Bank Dr / Bad Debts Recovered Cr); the provision
  itself is a year-end adjustment, left to the Chapter 19 adjustments milestone.
- Subsidiary books (`engine/daybooks.js`, notes ch10–11): a business's transactions are routed by the notes' filters — cash or bank
  → Cash Book (double column; contra entries on both sides marked C; a dishonoured cheque credits the bank column; a bank credit
  balance is an overdraft carried down on the debit side), credit goods → Purchases / Sales Book, their returns → the Return books,
  everything else → Journal Proper. A settlement discount goes through the Journal Proper (the three-column cash book is out of the
  syllabus). Day books take trade discount in the details column (never posted). Petty cash: analytical, imprest system. The
  engine reproduces Ch 10 Illustrations 1, 4, 5 and Ch 11 Illustrations 1, 2; GST in the books waits for the GST chapter.
- Adjustments (`engine/adjust.js`, notes ch19): the notes' master table. An adjustment given below the TB is a journal entry shown
  twice (Trading/P&L and Balance Sheet; samples both in T&PL; fire three times with a claim); inside the TB once. Inner Add/Less
  column next to the item it changes. Debtors ladder: further bad debts → PDD on what is left → provision for discount on good
  debtors; P&L charge = bad debts + further + new − old (negative ⇒ excess credited). Interest on loan for the period; depreciation
  on additions for the months used; interest on capital on opening capital (+ additions); manager's commission last, rate/100 or
  rate/(100 + rate). A running business's TB (parties grouped as Debtors/Creditors) can be adjusted. Reproduces Problems 1–4.
- BRS (`engine/brs.js`, notes ch13): balances are signed (+ favourable, − overdraft); each item has an effect d on PB − CB.
  From the cash book d = +1 → Plus, d = −1 → Minus; from the pass book reversed. The starting balance sits in Plus (favourable) or
  Minus (overdraft); Plus − Minus is the other balance, negative ⇒ overdraft. The Add/Less format (overdraft written positive,
  every item reversed) is shown too and must give the same answer. Amended cash book = items recorded by the bank only + errors
  in the cash book; unpresented/uncollected cheques and bank errors stay in the BRS. Extracts are matched by cheque/reference and
  amount; last month's outstanding cheque explains a difference in the opening balances. A running business's bank statement:
  cash deposits clear the same day, cheques in 1–5 days (seeded), bank charges and interest at the end. Reproduces Ill. 1–8.
- GST (`engine/gst.js`, notes ch12): taxable value = list − trade discount + freight in the invoice; same State → CGST + SGST
  (UTGST in a UT without legislature) at half the rate, else IGST; input tax (goods, expenses, assets) is credit, reduced by purchase
  returns and by drawings / free samples / loss (ITC reversed at cost + GST); output tax reduced by sales returns. Set-off in the
  textbook order (IGST credit → IGST, CGST, SGST; CGST → CGST, IGST; SGST → SGST, IGST; C and S never cross), one entry per credit used,
  cash paid for the rest, unused credit carried forward. Reproduces the notes' Illustrations 1–5. ABC Traders' Playground does not
  charge GST yet.
- Assumptions are stored with the transaction and shown (for example "mode not stated — assumed cash").

## 5. Milestones (one at a time; wait for "continue")

| # | Milestone |
|---|---|
| 0 | Spec, engine + tests, first end-to-end screen (capital → furniture → equation, journal, ledger, TB, dashboard) — **done 2026-11-11** |
| 1 | Live Dashboard + Transaction Playground with the animated 10-step flow (play, pause, step, speed, reduced motion) — **done 2026-11-11** |
| 2 | Accounting Equation Simulator + Debit & Credit Laboratory (20 graded transactions) — **done 2026-11-11** |
| 3 | Journal & Ledger Simulator (two-way trace) + Trial Balance Lab (error hunts) — **done 2026-11-11** |
| 4 | Financial Statements Studio (closing-stock step, drill-down) + CEO dashboard with charts — **done 2026-11-11** |
| 5 | Demo library + generator (topics × levels × endless numbers, step-through), Playground pre-filled values, flow Explorer view + live preview, endless Trial Balance cases with hint ladder and worked solutions — **done 2026-11-11** (re-planned with the owner) |
| 6 | **Rectification of errors** (Chapter 17) — **done 2026-11-11**: rectification engine, Rectification Lab (classic + endless sets at three levels), new error kind "wrong amount in the book of original entry" |
| 6b | **Depreciation** (Chapter 15) — **done 2026-11-11**: `engine/depreciation.js`, Depreciation Lab (Explore + classic and endless problems), depreciation and asset sale in the running business |
| 6c | **Provisions and Reserves** (Chapter 16) — **done 2026-11-11**: `engine/provisions.js`, Provisions & Reserves Lab (Explore, "Which is it?" trainer, classic and endless problems on the provision for doubtful debts, secret reserves and reserves), bad debts in the running business |
| 6d | **Subsidiary books** (Chapters 10–11) — **done 2026-11-11**: `engine/daybooks.js`, Subsidiary Books Lab (your books for any business, "Which book?" trainer, classic and endless problems) |
| 6e | **GST** (Chapter 12) — **done 2026-11-11**: `engine/gst.js`, GST Lab (invoice calculator, set-off, supply chain; "Which GST?" trainer; classic and endless months) |
| 6f | **BRS** (Chapter 13) — **done 2026-11-11**: `engine/brs.js`, Bank Reconciliation Lab (match the books, BRS builder in both formats, amended cash book; "Plus or Minus?" trainer; classic and endless problems) |
| 6g | **Adjustments** (Chapter 19) — **done 2026-11-11**: `engine/adjust.js`, Adjustments Lab (a business at its year end with both effects highlighted, debtors ladder, manager's commission; "Where does it go?" trainer; classic and endless problems) |
| 6x | **Exam Practice** — **done 2026-11-12**: mistake-centred practice across all chapters (trap questions with per-option explanations, numerical questions with diagnosed wrong answers, review box, practice paper weighted 12 / 44 / 24 by unit as in the CBSE 2025-26 design) |
| 6h | Next chapter: incomplete records (Chapter 20) |
| 7 | Financial Time Machine + What-If simulator |
| 8 | Challenges, levels, achievements, weak areas |
| 9 | Notes deep links both ways, Study Hub card, single-file standalone build, full test pass |
| later | Class 12 pack, General pack |

## 6. Quality bar

- Every expected figure in the tests is worked out independently (Python) before it is written into a test.
- `node --test Accounting-Universe/tests/` must pass; the browser test must pass with no script errors and no
  sideways scrolling at 390 px; screenshots are viewed at 1280 px and 390 px.
- Never a hard-coded financial value on screen: everything comes from the engine.
