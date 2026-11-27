# Accountancy XI — Interactive Labs: design spec

Approved 2026-10-22 (owner). Sister of the Applied Maths labs (`CBSE-11/Applied-Maths/Labs`): same look, same
kit, same workflow. Read `../../../../CLAUDE.md` §7 first — everything there applies here too; this file only records
what is different for Accountancy.

## 1. Intent

A CBSE Class XI Accountancy (055) student should be able to open one offline HTML file and **prepare, practise,
play with and understand to the root** every chapter in T.S. Grewal order, and score 100/100 (80 theory + 20 project).
Content source: the verified chapter fragments in `../../src/frag/chNN_detail.html` (+ cheat/quick) and the syllabus
scope in `../../src/SPEC.md`. We do not have the T.S. Grewal book; illustrations are our own, in its style.

Goals: every question type the paper uses (journal, ledger, cash book, BRS, depreciation, rectification, final
accounts, statement of affairs, MCQ, Assertion–Reason, case/competency, missing value), each with try-first → check →
reveal one step at a time; interactive widgets that show the working; trainers with score and streak; a quiz bank per
lab; a format/formula sheet with "Where marks are lost".
Non-goals: anything outside the 2026-27 syllabus (conversion method, change of depreciation method, cash flow).
Anti-goals: an answer key that is wrong (every number recomputed in Python), formats that differ from the PDF pack.

> **Status (2026-10-22): all 11 labs built, tested (Playwright) and committed.** The hub reads `labs.json`; `PLANNED` in
> `build_all.py` is empty. Shared engine additions since approval: final-accounts engine in `acckit.js` (lab 8), transaction
> engine in `accproj.js` (lab 11) — see CLAUDE.md §7b.

## 2. Files

```
CBSE-11/Accountancy/Labs/
├── Accountancy_Lab_Complete.html      hub + every lab (built)
├── chapter-labs/*.html                one file per lab (built)
└── src/
    ├── SPEC.md                        this file
    ├── labs.json                      single source of truth: id, js, out, title, sub, unit, ch, tabs, blurb, test
    ├── acckit.js  acc.css             accounting layer on top of the Maths kit (see §4)
    ├── accNNNN.js                     one lab file per lab (acc0506.js = Ch 5–6 …)
    ├── build.py  build_all.py  rebuild_all.py   same CLI as the Maths ones; they read kit.css/kit.js from
    │                                  ../../Applied-Maths/Labs/src (never copy the kit — one source)
    └── tests/testNNNN.py, testAll.py  Playwright; expected answers computed independently in Python
```
Hub units (theory 80): **Unit 1** Theoretical Framework 12 · **Unit 2** Accounting Process 44 · **Unit 3** Financial
Statements of Sole Proprietorship 24 · **Part C** Project 20.

## 3. The labs (build order = delivery order; one at a time, wait for "continue")

| # | id | file | Chapters | Hub unit | Signature widgets |
|---|---|---|---|---|---|
| 1 | acc0506 | Accounting_Equation_DrCr_Lab.html | 5–6 | 2 | equation playground, effect trainer, account classifier, Dr/Cr machine, T-account poster |
| 2 | acc0812 | Journal_GST_Lab.html | 7, 8, 12 | 2 | voucher → entry, journal-entry grid, GST (CGST/SGST/IGST, ITC set-off), discounts, compound/opening entries |
| 3 | acc0914 | Ledger_Trial_Balance_Lab.html | 9, 14 | 2 | post a journal by clicking, balance c/d–b/d, TB builder, errors the TB catches |
| 4 | acc1011 | Cash_Book_Subsidiary_Books_Lab.html | 10–11 | 2 | double-column cash book + contra, petty cash imprest, day books, "which book?" |
| 5 | acc13 | Bank_Reconciliation_Lab.html | 13 | 2 | cash book vs pass book, ± effect of each item, both starting points, overdraft, amended cash book |
| 6 | acc1516 | Depreciation_Provisions_Reserves_Lab.html | 15–16 | 2 | SLM vs WDV curve, schedule builder, disposal, provision for depreciation a/c, provision vs reserve sorter |
| 7 | acc17 | Rectification_Lab.html | 17 | 2 | error classifier, rectification entry builder, suspense account that closes |
| 8 | acc1819 | Final_Accounts_Lab.html | 18–19 | 3 | adjustments engine (toggle → T&PL + BS re-flow), "where does it go?" trainer, fill-in statements |
| 9 | acc20 | Incomplete_Records_Lab.html | 20 | 3 | statement of affairs builder, profit formula, missing-figure finder |
| 10 | acc0104 | Foundations_Lab.html | 1–4 | 1 | term matcher, concept→situation trainer, capital vs revenue sorter, cash vs accrual simulator, GST features |
| 11 | accproj | Project_Companion_Lab.html | Part C | C | mini accounting engine: transactions → journal → ledger → TB → T&PL → BS, pie/bar charts |

Standard tab structure (keep): Start · interactive tabs · a "Which…?" trainer · Worked examples (+ random generators)
· Quiz (~30 bank, 10 per attempt) · Format & formula sheet (formats, "Where marks are lost", book slips).

## 4. The accounting layer (`acckit.js`, `acc.css`)

Loaded after `kit.js` in every Accountancy lab. Keep it generic; lab-specific code stays in the lab file.
- **Formats** (same classes as the PDF pack so students see one layout everywhere):
  `jt(rows, caption)` journal table (`Dr.` tag, `To …` credit lines, narration row, totals);
  `tacc(title, left, right, o)` two-sided account / statement with `.drcr` header, `tr.tot`, `c/d`–`b/d`;
  `eqTable(cols, rows)` accounting-equation table with running balances.
- **Account dictionary** `ACC`: name, synonyms, modern type (A/L/C/R/E), traditional type (personal natural /
  artificial / representative, real tangible / intangible, nominal), normal balance. Used by classifiers, Dr/Cr machine,
  checkers and generators in every lab.
- **Checkers** (return 'ok' | 'no' | 'blank' | 'close' like the kit):
  `chkDrCr(dr[], cr[])` — accepts "Cash Dr, Capital Cr", "Dr Cash / Cr Capital", "debit cash credit capital", order-free,
  synonyms via `ACC`; `chkClass(modern, trad)` — "asset; real" etc.; `chkWords(list)` — one of several accepted words;
  `chkEntry(lines)` (lab 2 onwards) — journal-entry grid: set equality of {account, side, amount}, order-free.
  Numeric answers keep the kit's `checkNum` (₹ amounts; tolerance absolute 0.5 when |ans| ≥ 1000).
- **Engine** (grows lab by lab): `Ledger` class — post(entry) → accounts → balances → trial balance; used by the
  playgrounds, the random-problem generators (self-balancing by construction) and the Project Companion.
- **Money**: `₹` with Indian grouping (`rs(x, 0)` from the kit); no paise unless the question has them.
- **Dates**: financial year 2026-27 (April–March) unless an illustration says otherwise. GST 5 % / 18 %.

## 5. Quality bar (in addition to CLAUDE.md §4)

- Every illustration balances; totals, balances, profit, closing capital and BS totals are recomputed in the test.
- Both approaches (modern and traditional) are shown wherever Dr/Cr is explained; both give the same entry.
- Wording follows NCERT definitions and T.S. Grewal formats (Dr./Cr., To/By, c/d, b/d, L.F./J.F., narration).
- "Where marks are lost" lists the presentation slips examiners deduct for (narration, L.F., wrong side, no check line).
- Screenshots at 1280 px and 390 px looked at before delivery; no horizontal overflow (wide tables scroll inside
  `.tablewrap`).
- Delivery message per lab: what is inside by tab, what was verified, slips found in our own fragments.
