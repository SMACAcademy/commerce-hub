# Accounting Universe

Run a virtual business — **ABC Traders** — and watch every transaction travel through the accounting system:
business event → accounts → debit and credit → journal → ledger → trial balance → equation → statements → CEO view.
Every figure on screen comes from one tested accounting engine, so all views always agree.

Design and decisions: [`docs/SPEC.md`](docs/SPEC.md). The owner's original brief: [`docs/master-prompt.md`](docs/master-prompt.md).

## Open it

**Through the Study Hub** (the usual way): sign in to the Hub, then Accountancy → **Accounting Universe**, or the
**🌐 Practise** button on a chapter (Ch 5, 6, 7, 8, 9, 14, 15, 17, 18) — on the home page and on the chapter's reading pages. It opens
the matching screen; **← Study Hub** in the app goes back, and each lab links to its chapter notes. "Save for offline" on
Accountancy also keeps the app. Or double-click **`app/index.html`** (works offline without the Hub). The business and
progress are saved in the browser, on that device (the same storage whether opened through the Hub or not on the same address).

## Status

| Milestone | What works | Date |
|---|---|---|
| 0 | Engine with tests; first screen: dashboard, the 9-step flow of any transaction, equation (books view and stock view), journal, trial balance, ledger (T-accounts), statement summary with the closing-stock step, history with undo/redo, the ABC Traders demo | 2026-11-11 |
| 1 | Menu with three live sections. **Dashboard**: financial position and performance cards (each opens the account, list or statement behind it), accounting health, a timeline of cash, debtors and creditors, receivables, payables, recent purchases and sales. **Playground**: 16 transaction tiles + 7 more, a form with a live journal preview and the engine's refusal reasons, the position strip with changes, and the animated 10-step flow player (Previous / Play-Pause / Next / Replay, speed 0.5–3×, click any step, keyboard, reduced motion). **Books**: equation, journal, trial balance, ledger and statements on one page. An inspector drawer drills from any statement line back to the postings and the original transaction, which replays in the Playground | 2026-11-11 |
| 2 | **Equation** (Assets = Capital + Liabilities): balance scale and three columns of blocks; each transaction animates before → after (assets first, the scale tips, then capital and liabilities level it); "what happened" in words (which asset rose or fell, did capital or liabilities change, why it still balances); the brief's 8-step story, "try your own" (15 kinds, sales with their cost), history replay, the exact treatment with the 10-step flow; works on a practice business or on ABC Traders. **Debit & Credit**: two-minute theory (double entry, golden rules, modern rules, how they connect) and 20 graded transactions in 4 levels — pick the accounts, then personal/real/nominal and debit/credit for each, then the entry animates into T-accounts with both rules; up to 3 stars each, kept on the device | 2026-11-11 |
| 3 | **Journal & Ledger**: the engine's journal with L.F. (ledger folios, numbered in order of first use) and a card that explains each entry (accounts chosen with their rules, amounts, narration, where it was posted); click an entry → its postings light up in the ledger; click a ledger line → back to its entry and the business transaction; any account as a full T-account with J.F., an opening balance b/d from any point, debit and credit movements and the closing balance worked out. **Trial Balance**: ABC Traders' own trial balance (totals, difference, agreement, balance beam), then an error hunt — ten trainees' April books, each hiding one kind of error (wrong side, wrong amount, partial and complete omission, wrong account, principle, reversal, compensating, wrong figure copied into the TB, or none); investigate with the source documents, their journal and ledger, and the difference clues (half, exact amount, ÷ 9), then answer; up to 3 stars per case; a table of which errors the trial balance catches | 2026-11-11 |
| 4 | **Statements** studio in five steps: trial balance → closing stock (count it here) → Trading A/c → Profit & Loss A/c → Balance Sheet, in the NCERT horizontal format (returns shown inside, Balance Sheet grouped into capital, non-current and current items). Every figure drills down: line → what it is made of → ledger account → journal entry → original transaction, with a breadcrumb; and forward: pick a transaction to see (and highlight) every statement line it reaches. A bigger example (returns, wages, carriage, a loan with interest). **CEO**: net profit, cash + bank and equity up top; position and performance cards each with one line of why it matters; outstanding customer and supplier payments and cash availability; seven interactive charts (asset composition, who funds the business, revenue and expenses, cash movement, receivables and payables, profitability, start vs now), each bar opening its account, statement line or transaction, with tooltips and a table view | 2026-11-11 |
| 5 | **Demos**: a library with 9 topics in chapter order (equation, debit/credit, journal, credit dealings, cash and bank, ledger, trial balance, final accounts, everything) × 3 levels × endless demo numbers (the same number always gives the same demo) across 10 business themes; load all at once or step through in the Playground (Next, Preview it, Record all the rest, then keep pressing Next — the generator makes up more that fit; New demo, same topic); 3 starter demos; demos open in a demo copy, “↩ My business” goes back. **Playground**: every transaction opens pre-filled with values that fit the books — one click records it. **Flow player**: Explorer view (all ten steps on one screen) and a live preview of the transaction before it is recorded. **Trial Balance**: endless generated error cases (Easy, Medium, Hard), a detective's hint ladder (method → narrow it down → worked solution step by step, each costing a star), tick-mark method in the journal, solved count and streak | 2026-11-11 |
| 6 | **Rectification** (Chapter 17): errors stated as in a textbook question; for each, say what kind it is (omission, commission, principle, compensating; one- or two-sided), write the rectification (a journal entry; before the trial balance a note for a one-sided error; after it, the Suspense A/c takes the missing side) and its effect on profit. Hints: the 3-step method, then should-vs-was for this error; Show the solution gives the three columns and the entry with narration. When all are done: the Suspense A/c drawn and closed, the trial balance agreeing, and the statement of correct net profit. Two classic sets and endless ones (Easy before the TB, Medium with Suspense, Hard with 7 errors and the corrected profit). The Trial Balance Lab gains the error "wrong amount in the book of original entry" | 2026-11-11 |
| 6b | **Depreciation** (Chapter 15): Explore one asset (cost, month, rate, SLM or WDV, charged to the asset or to a Provision for Depreciation A/c) with the working note, a chart comparing SLM and WDV, the ledger accounts and the journal, and a rate finder (SLM from life and scrap; the WDV formula). Problems: the four multi-year illustrations of the notes and endless ones (Easy one asset; Medium two; Hard a sale with profit or loss, often with Provision and Disposal accounts) — enter each year's depreciation, the profit or loss and the closing balances; hints, then the full worked solution. In the Playground: Charge depreciation and Sell an old asset, flowing into the P&L and Balance Sheet | 2026-11-11 |
| 6c | **Provisions & Reserves** (Chapter 16): Explore the provision for doubtful debts for one year (debtors, bad debts during the year and further, rate, old provision) with a needed-vs-provided picture, the journal, Bad Debts and Provision accounts and the P&L and Balance Sheet extracts; carry it to the next year; share a profit out to reserves (refused for a loss); provision vs reserve table. **Which is it?**: 27 situations → provision, general / specific / capital / secret reserve or reserve fund, with the reason, score and streak. Problems: six classics (notes Illustrations 1–4, MCQ 6 and a three-year problem) and endless ones on three topics × three levels; hints, then the worked solution. In the Playground: Write off a bad debt and Recover a bad debt | 2026-11-11 |
| tuning | **Endless practice everywhere** (2026-11-11): Equation — the notes' story or endless generated stories for any of the ten businesses at three levels, stepped (From step 1 / Back / Next), played through, or started again; Try your own uses the story's own people and starts pre-filled. Debit & Credit — an endless quiz on a running business, answered by traditional rules (personal / real / nominal) or modern rules (asset, liability, capital, drawings, revenue, expense — increases or decreases → debit or credit). Journal & Ledger — a "Write the entry" quiz tab (endless). Every question screen now has "Show the answer" (with the reasoning) from the start | 2026-11-11 |
| 6d | **Subsidiary Books** (Chapters 10–11): **Your books** — a month of any of the ten businesses (endless, three levels) or ABC Traders split into the double column Cash Book (contra C, overdraft), Purchases, Sales and Return books and the Journal Proper, with the reason for each transaction's book and what is posted where. **Which book?** — the notes' 20 situations mixed with generated transactions. **Problems** — five classics (single column, double column with overdraft, Purchases and Sales Books with trade discount, analytical petty cash) and endless months | 2026-11-11 |
| 6e | **GST** (Chapter 12): **Explore** — invoice calculator (list price, trade discount, freight, rate, seller and buyer places → CGST + SGST / CGST + UTGST / IGST, and the entries in both books), the set-off of input tax credit step by step in the textbook order, and a supply chain showing each dealer pays only on the value added. **Which GST?** — the type of GST for city pairs (Delhi and Puducherry levy SGST; Chandigarh, Ladakh … UTGST) and whether input tax credit is allowed. **Problems** — the notes' Illustrations 1–5 and endless months at three levels, with the journal, the working note, the set-off and the GST accounts | 2026-11-11 |
| 6f | **Bank Reconciliation Statement** (Chapter 13): **Explore** — *Match the books*: a month of a business's bank column and the bank's pass book (any theme business, or your own Playground business, whose bank statement is made from its transactions with cheques taking days to clear); tick the items in both, and the unticked ones become the BRS from either book and the amended cash book. A *BRS builder* shows the Plus/Minus and Add/Less formats side by side, from either book, favourable or overdraft. **Plus or Minus?** — place an item from each of the four starting points, decide amended cash book or BRS only, and the notes' MCQs and A–R. **Problems** — the notes' Illustrations 1–8 and the case study, and endless problems at three levels (Hard: many errors, an amended cash book, or extracts to tick) | 2026-11-11 |
| 6g | **Adjustments in final accounts** (Chapter 19): **Explore** — any theme business (or your Playground business) at its year end: add adjustments one at a time (outstanding, prepaid, accrued, advance, depreciation, interest on loan, bad debts and provisions, fire, goods taken or given away, interest on capital and drawings, manager's commission) and click one to see both of its effects light up in the Trading and P&L Account and the Balance Sheet, with the adjusting entry; a debtors ladder and a manager's-commission calculator. **Where does it go?** — the two effects of each adjustment, items given inside the trial balance, and the notes' MCQs and A–R. **Problems** — the notes' Problems 1–4 and endless problems at three levels, with the full statements, working notes and entries | 2026-11-11 |
| 6x | **Exam Practice** (all chapters, 2026-11-12): **Practice** — one question at a time from 72 trap questions (every wrong option says why it is tempting and wrong), the labs' 337 quiz questions and 20 kinds of endless numerical questions with a **mistake detector** (type the figure a common slip gives and the slip is named, with its fix and the lab to practise it); filter by unit, chapter and kind. **Practice paper** — 20 objective + 5 numerical questions (40 marks, 50 minutes) in the CBSE 2025-26 unit proportion 12 / 44 / 24. **My mistakes** — your own slips, most frequent first, and every missed question again until it is right three times | 2026-11-12 |
| 6y | **Step back and forward** (2026-11-12): ↶ / ↷ beside the transaction count in the header undo or redo the last transaction from any screen ("2 of 3 txn" while some are undone), with a message that names the transaction and offers Redo. In a demo, **◀ Back one step** and **⏮ Start again** sit in the stepper; an undone transaction goes back to the front of the demo's queue, and Next brings the same one back. **Fixed assets** now appear beside cash, bank, stock and debtors in the Playground's position tiles, the Dashboard and the player's CEO step; the tiles are grouped as Assets | Liabilities + Owner's equity and end with the equation line | 2026-11-12 |
| 6h–9 | Planned — see `docs/SPEC.md` §5 (more chapters next) | |

## Folders

| Folder | What is in it |
|---|---|
| `engine/` | The accounting engine — no screen code. `money.js` (integer paise), `accounts.js` (chart of accounts), `actions.js` (business actions → journal entries), `books.js` (journal, ledger, trial balance, equation, stock, statements, KPIs), `business.js` (transaction store: replay, undo/redo, edit, what-if fork, tracing), `errors.js` (book-keeping errors made on a copy of correct books, for the Trial Balance Lab), `rectify.js` (rectification: should − done, Suspense, effect on profit, answer checker), `depreciation.js` (`AU.dep.solve`: schedule, journal, ledger accounts for SLM/WDV, asset or provision method, sales), `adjust.js` (`AU.adj`: Trading, P&L and Balance Sheet with adjustments, the two effects, adjusting entries, a business's TB), `brs.js` (`AU.brs`: BRS from either book, amended cash book, matching extracts, a business's bank statement), `gst.js` (`AU.gst`: invoice, set-off, a month's entries, supply chain), `daybooks.js` (`AU.sub`: cash book, day books, journal proper, petty cash, which book), `provisions.js` (`AU.prov`: provision for doubtful debts year by year, secret reserve, reserves) |
| `packs/` | Learning content. `exam.js` (mistake catalogue, numerical generators with diagnosed wrong answers), `traps.js` (trap questions), `labquiz.js` (GENERATED from the Accountancy labs' quiz banks by `import_lab_quiz.js`). `class11.js`: ABC Traders demo, the first flow, CEO notes, links to the chapter notes, Dr/Cr questions, trial balance cases, the Studio example; `generator.js`: the demo generator (`AU.gen`: `make`, `extend`, `suggest`, `tbCase`) |
| `app/` | The screens: `index.html` (shell), `core.js` (state, router, menu, shared tables, inspector drawer), `flow.js` (the reusable transaction-flow player `UI.Flow`), `dashboard.js`, `playground.js`, `equation.js`, `drcr.js`, `journal.js`, `jquiz.js`, `sblab.js`, `gstlab.js`, `brslab.js`, `adjlab.js`, `exam.js`, `tblab.js`, `studio.js`, `ceo.js`, `rectlab.js`, `deplab.js`, `provlab.js`, `books.js`, `demos.js`, `app.css`. Routes: `#/dashboard`, `#/demos`, `#/playground` (`?replay=<txn id>`, `?do=<action>&amount=`), `#/equation`, `#/drcr`, `#/journal`, `#/daybooks`, `#/gst`, `#/brs`, `#/adjust`, `#/exam` (`?ch=N`), `#/tb`, `#/rectify`, `#/depreciation`, `#/provisions`, `#/statements` (`?tab=`, `?line=pl:np`), `#/ceo`, `#/books` |
| `tests/` | `engine.test.js` (Node), `test_app.py` (browser), `expected.py`, `expected_m2.py` … `expected_m6c.py` (independent recomputation of every expected figure: Dr/Cr answers, trial balance cases, final accounts of both example businesses) |
| `docs/` | Spec and the original brief |

## Test

```bash
node --test "Accounting-Universe/tests/*.test.js"
```

```bash
py -3.10 Accounting-Universe/tests/expected.py
```

```bash
py -3.10 Accounting-Universe/tests/expected_m2.py
```

```bash
py -3.10 Accounting-Universe/tests/expected_m3.py
```

```bash
py -3.10 Accounting-Universe/tests/expected_m4.py
```

```bash
py -3.10 Accounting-Universe/tests/expected_m5.py
```

```bash
py -3.10 Accounting-Universe/tests/expected_m6.py
```

```bash
py -3.10 Accounting-Universe/tests/expected_m6b.py
```

```bash
py -3.10 Accounting-Universe/tests/expected_m6c.py
```

```bash
py -3.10 Accounting-Universe/tests/expected_m6d.py
```

```bash
py -3.10 Accounting-Universe/tests/expected_m6e.py
```

```bash
py -3.10 Accounting-Universe/tests/expected_m6f.py
```

```bash
py -3.10 Accounting-Universe/tests/expected_m6g.py
```

```bash
py -3.10 Accounting-Universe/tests/expected_exam.py
```

```bash
py -3.10 Accounting-Universe/tests/test_app.py
```

The browser test saves screenshots in `_preview/au/` (git-ignored). All three must pass before a milestone is committed.

## Accounting choices worth knowing

- Goods use the CBSE periodic method (Purchases and Sales accounts). Closing stock comes from a physical count or,
  when every sale carries its cost, from the cost records. Without it the statements are not produced, because the
  Trading Account would show unsold goods as a loss.
- The equation has two exact views. The **stock view** (NCERT Chapter 5 style) is used whenever the goods on hand
  are known at cost. Otherwise the **books view** keeps purchases on the expense side until the stock is counted.
- Impossible transactions are refused with the reason (cash below zero, repaying more loan than owed, dates going
  backwards). Unusual but valid ones are allowed with a warning (paying a supplier more than owed creates an advance).
