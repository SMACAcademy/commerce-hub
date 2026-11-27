# Accountancy XI (CBSE 055, 2026-27) — study-pack fragment spec

You are helping build three colourful A4 PDFs for a CBSE Class XI **Accountancy** student, following the chapter
structure of **T.S. Grewal's Double Entry Book Keeping — Financial Accounting, CBSE Class 11 (2026-27 edition, Sultan Chand)**.
Goal set by the parent: *"just by studying the detailed PDF, the student should score 100/100"* (80 theory + 20 project).

We do NOT have the T.S. Grewal book itself (it is copyrighted). Build the content from:
- the **official CBSE 2026-27 syllabus** (below — this decides what is examinable and what is excluded),
- the **NCERT textbooks** "Financial Accounting – I" (Part I, keac1xx) and "Financial Accounting – II" (Part II, keac2xx),
  freely published by NCERT. Try WebFetch on e.g. `https://ncert.nic.in/textbook/pdf/keac101.pdf` (chapter 1),
  keac102 … keac107, keac201 … keac203 etc., or WebSearch for the chapter. Use them for definitions/wording CBSE expects.
- your own solid knowledge of Indian accounting practice at Class XI level, as T.S. Grewal teaches it (formats, rules,
  standard illustrations and question types). **Do not copy T.S. Grewal text or questions verbatim**; write original
  explanations and original illustrations in the same style and at the same difficulty, covering every question type the
  book and CBSE papers use (journal entries, ledger, cash book, BRS, depreciation tables, rectification, final accounts with
  adjustments, statement of affairs, MCQ, Assertion–Reason, case-study, competency-based, missing-value questions).

## Official CBSE syllabus 2026-27 (Class XI, theory 80 marks, 3 hrs; project 20)
- **Unit 1 Theoretical Framework (12 marks)**: Introduction to accounting (meaning, objectives, advantages, limitations, users,
  qualitative characteristics, role in business, basic terms — entity, business transaction, capital, drawings, liabilities
  (non-current, current), assets (non-current: tangible & intangible; current), expenditure (capital & revenue), expense,
  income, profit, gain, loss, purchase, sales, goods, stock, debtor, creditor, voucher, discount — trade & cash).
  Theory base: GAAP, basic accounting concepts (business entity, money measurement, accounting period, full disclosure,
  materiality, prudence/conservatism, cost, matching, dual aspect, revenue recognition, verifiability & objectivity,
  going concern, consistency); system of accounting; basis of accounting (cash, accrual); Accounting Standards: applicability
  in Indian context; Ind AS (concept/applicability only); **GST: characteristics and advantages**.
- **Unit 2 Accounting Process (44 marks)**: source documents & vouchers; accounting equation; rules of debit & credit
  (both approaches — accounting-equation approach and traditional personal/real/nominal); books of original entry — journal;
  special purpose books — cash book (simple, with bank column, petty cash book), purchases, sales, purchases return,
  sales return, journal proper; ledger (format, posting, balancing); **Note: GST to be covered in journal entries, with trade
  discount, freight & cartage, simple GST calculation (CGST/SGST/IGST), GST is confined to Class XI**.
  BRS (need, preparation, corrected cash balance). Trial balance (objectives, **balance method only**), errors (omission,
  commission, principle, compensating), detection and rectification, suspense account. Depreciation (meaning, features, need,
  causes, factors; other similar terms: depletion, amortisation; methods SLM and WDV incl. merits/demerits/differences;
  methods of recording — charging to asset a/c, creating provision for depreciation/accumulated depreciation a/c;
  treatment of disposal of asset; **change of method is excluded**). Provisions and reserves (meaning, objectives, difference,
  types of reserves: revenue, capital, general, specific; secret reserve; difference between reserve and reserve fund).
- **Unit 3 Financial Statements of Sole Proprietorship (24 marks)**: meaning, objectives, importance; revenue & capital
  receipts/expenditure; deferred revenue expenditure; opening journal entry; trading & P&L a/c (gross profit, operating profit,
  net profit); balance sheet (need, grouping, marshalling); adjustments: closing stock, outstanding expenses, prepaid expenses,
  accrued income, income received in advance, depreciation, bad debts, provision for doubtful debts, provision for discount on
  debtors, abnormal loss, goods taken for personal use / staff welfare, interest on capital, managers' commission. Preparation of
  T&PL and BS of sole proprietorship with adjustments. Incomplete records: features, reasons, limitations; ascertainment of
  profit/loss by **statement of affairs method only** (conversion method excluded).
- **Part C Project (20 marks)**: one of (1) collect source documents, prepare vouchers, record transactions;
  (2) BRS from given cash book & pass book with 20–25 transactions; (3) comprehensive project of a sole proprietor
  (journal → ledger → TB → T&PL → BS, with pie/bar charts of expenses/incomes/assets/liabilities; may include simple GST).
- Question paper design: Remembering & Understanding 40%, Applying 30%, Analysing/Evaluating/Creating 30%.

**GST rates**: GST rates were rationalised from 22 Sep 2025 to mainly 5% and 18% (40% for luxury/sin goods). Use 5%/18% in
your illustrations, and add one note that older papers/books use 12%/28% — the method is identical.

## What you produce (for EACH chapter), in `/home/claude/acc11/frag/`
1. `chNN_detail.html` — **Detailed study guide** (typically 5–12 A4 pages per chapter; heavy practical chapters more).
   Everything examinable: definitions (NCERT-style wording), concepts, rules, formats, step-by-step procedures, special cases,
   differences tables (e.g. capital vs revenue, provision vs reserve, SLM vs WDV, trial balance errors), and:
   - 3–8 **fully worked illustrations** per practical topic covering each question type (journal + ledger + balancing, cash book,
     BRS both starting points & overdraft, depreciation tables over several years with disposal, rectification before/after TB with
     suspense a/c, final accounts with every adjustment, statement of affairs). Use realistic Indian figures in ₹ with Indian
     comma grouping (1,25,000). **Every illustration must balance — verify all arithmetic with python** (totals, balances, TB
     agreement, BS totals, depreciation schedules).
   - Theory question practice: MCQs, Assertion–Reason (with the standard CBSE option key), case-based and competency-based
     questions with answers.
   - `memo` boxes (mnemonics, e.g. DEAD CLIC, golden rules), `trap` boxes (common mistakes examiners deduct for), `tip` boxes
     (presentation: narration, L.F./J.F., c/d–b/d, headings, working notes, how marks are split), and a `check` self-test at the end
     with answers, plus a short recap.
   - Diagrams (inline SVG) where they help: accounting cycle, classification trees (assets/liabilities/accounts), flow of GST
     (intra- vs inter-state, ITC set-off order), BRS logic, depreciation curves SLM vs WDV, structure of final accounts.
2. `chNN_cheat.html` — **Topic cheat sheet**: 1–2 A4 pages, 2-column cards (`<div class="cols">`), colourful, scannable.
3. `chNN_quick.html` — **One-glance pre-exam block**: ONLY rules/formats/formulas/must-remember points, ultra compact (≈⅓–½ page
   at 7.9pt). Single `<div class="qchap tX"><h3><span class="n">Ch N</span>Title</h3>…</div>`. No illustrations.

Fragments are body content only (no `<html>`, `<head>`, `<style>`, `<script>`, no external resources). Inline SVG is fine
(prefix all SVG ids with your chapter number, e.g. `c15arrow`, to avoid clashes).

## Chapters (T.S. Grewal 2026-27 order) → unit → theme class
| Ch | Title | Unit | theme |
|---|---|---|---|
| 1 Introduction to Accounting · 2 Basic Accounting Terms · 3 Theory Base of Accounting, AS & Ind AS · 4 Bases of Accounting | Unit 1 Theoretical Framework (12) | t1 |
| 5 Accounting Equation · 6 Rules of Debit and Credit · 7 Source Documents & Vouchers · 8 Journal · 9 Ledger | Unit 2 Accounting Process (44) | t2 |
| 10 Cash Book · 11 Other Special Purpose Books · 12 Accounting of GST | Unit 2 (44) | t3 |
| 13 Bank Reconciliation Statement · 14 Trial Balance | Unit 2 (44) | t5 |
| 15 Depreciation · 16 Provisions and Reserves · 17 Rectification of Errors | Unit 2 (44) | t6 |
| 18 Financial Statements of Sole Proprietorship · 19 Adjustments in Financial Statements · 20 Incomplete Records | Unit 3 (24) | t4 |
| Project work | Part C (20) | t7 |

## Required skeleton (detail and cheat)
```html
<section class="chap t2">
  <div class="chead"><div><div class="cnum">Chapter 8 · Unit 2 Accounting Process</div><h2>Journal</h2>
    <div class="sub">short list of sub-topics</div></div><div class="cmeta">Unit 2 · 44 marks</div></div>
  ...
</section>
```

## Component vocabulary (see `/home/claude/acc11/style.css`; sample at `/home/claude/acc11/tmp/sample.html`)
General: `h3.sh`, `h4.ssh`, `.def>.dt`, `.card>h3` (+t1..t7), `.ex>.q+.sol(.ans)`, `.memo>h4(.big)`, `.trap>h4`, `.tip>h4`,
`.check>h4+ol>li(.a)`, `.fbig`, `.f`, `.fr`, `.fgrid`, `.pill`, `.lbl`, `.k`, `.flow>.step/.arr`, `.cols`, `.two`, `.three`,
`.fig>svg+.cap`, plain `table` (`class="c"` centres).
**Accounting formats (use these exactly):**
- Journal: `<table class="jt"><caption>Journal of …</caption><tr><th>Date</th><th>Particulars</th><th>L.F.</th><th class="amt">Dr. (₹)</th><th class="amt">Cr. (₹)</th></tr>`
  debit line `<td>Cash A/c <span class="dr">Dr.</span></td>`, credit line `<td class="to">To Capital A/c</td>`,
  narration row `<tr class="nar"><td></td><td colspan="4">(Being …)</td></tr>`, totals `<tr class="tot">…</tr>`; amounts `td.amt`.
- Ledger / T-account / Trading & P&L / horizontal Balance Sheet / Cash book: two-sided table
  `<div class="drcr"><span>Dr.</span><span>Cash Account</span><span>Cr.</span></div><table class="tacc">…`
  with the first cell of the right half carrying `class="mid"` (draws the centre rule); `tr.tot` for double-underlined totals;
  `tr.sub` for sub-total rows; `tr.cap` for section captions inside a statement. (For Balance Sheet use Liabilities | Assets.)
- Amount columns always `class="amt"`, Indian grouping, no decimals unless needed.
- Use `To … / By …` in ledger, `c/d` / `b/d` balancing, financial-year dates (April–March, year 2026-27 or 2025-26).

## Quality bar
- Follow CBSE syllabus scope (include everything in it; mark excluded items as "not in syllabus" if you mention them at all).
- Use the wording/conventions CBSE marking schemes follow (NCERT definitions; T.S. Grewal-style formats).
- **Verify every number with python.** Ledger balances, totals, TB agreement, BS tallying, depreciation, BRS results.
- Render and LOOK before finishing:
  `python3 /home/claude/acc11/render.py detail /home/claude/acc11/out/chNN_detail.pdf /home/claude/acc11/frag/chNN_detail.html --png /home/claude/acc11/prev/chNN_detail`
  (`cheat` / `quick` modes likewise), then Read several PNGs. Fix overflowing tables (wide statements: reduce columns or font with
  inline `style="font-size:.88em"`), overlapping SVG labels, broken symbols, big empty gaps. Cheat ≤ 2 pages; quick ≤ ~½ page.
- Do not modify style.css or render.py, or other agents' files. Temp files: `/home/claude/acc11/tmp/<your prefix>_*`.
- Finish with a SHORT report: files written, page counts, any scope decisions.
