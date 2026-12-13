# CLAUDE.md — Commerce Study Hub repository (PUBLIC)

Read this whole file before changing anything. It records who this is for, what exists, how every file is
built, and the quality rules agreed over many sessions. Follow it so new work comes out in **exactly the same
format** as what is already here.

## 1. Who and why

- **This repository is public** (https://github.com/SMACAcademy/commerce-hub) and is published as the website
  https://smacacademy.github.io/commerce-hub/ (see §10). It replaced the earlier private working repository on
  2026-11-27 (archived; its history is not carried over). Never commit personal details (full names, school, city,
  emails, phone numbers) or source material that is not ours (§9).
- **Audience: CBSE commerce-stream students**, one place for **Class 11 and then Class 12**. Today: CBSE Class XI
  **Applied Mathematics (241)**, **Accountancy (055, T.S. Grewal chapter order)**, **Business Studies (054, NCERT order)**
  and the Accounting Universe. Planned next: Economics (030) Class 11 — Statistics for Economics + Introductory Microeconomics
  (the NCERT *Indian Economic Development* book is examined in CBSE **Class 12**, not 11).
  Next: Class 12. **CA and CMA are not part of this hub** (decided 2026-11-27): CA Foundation material lives in its own
  app, `SMACAcademy/ca-ladder` (local folder `E:\Learn3AI\Claude\CA_Foundation`). Goal: *"just by studying these,
  the student should score 100/100"* (theory 80 + internal assessment 20 in both CBSE subjects).
- Content requests come from the owner, who supplies source material (books, PDFs, class notes) in `_inputs/`.
- Readers are students: plain English, short sentences, worked steps, colour, diagrams, memory tricks, common
  traps, exam presentation tips. No fluff.

## 2. Repository map

```
Commerce-Hub/
├── CLAUDE.md                ← this file
├── _inputs/                ← source material supplied for new content — GIT-IGNORED, never committed (§9)
├── .github/workflows/pages.yml ← publishes the website on every push to main (§10)
├── README.md                ← human overview + how to open things
├── index.html + sw.js      ← Study Hub home page (animated hero: site/home.js + home.css) + offline service worker (§11)
├── site/                   ← Study Hub: library.json (hand-edited), catalog.json + read/ (generated), app/reader/viewer files
├── tools/html2pdf.py        ← print any self-contained HTML page to A4 PDF (headless Chromium)
├── tools/build_site.py · serve_site.py · test_site.py · publish_site.py  ← build / serve with login / test / publish the Study Hub
├── CBSE-11/
│   ├── Applied-Maths/
│   │   ├── Labs/                         interactive HTML labs (offline, single file each)
│   │   │   ├── Applied_Maths_Lab_Complete.html   ALL 19 labs in one file: 11 chapter labs + 7 foundation labs F1–F7 + the stats lab (hub + menu + progress)
│   │   │   ├── chapter-labs/*.html               the 11 individual chapter labs (built output)
│   │   │   ├── foundation-labs/*.html            standard foundation labs F1–F7 (built from fnd.css/fnd.js/xb.css/xb.js/fndNN.js, shared with Class 12)
│   │   │   ├── other-labs/                       1 standalone lab from another chat, embedded whole in the combined file:
│   │   │   │                                     Descriptive_Statistics_Lab.html (the Functions lab from that chat was rebuilt as F7)
│   │   │   └── src/                              kit.js, kit.css, labNN.js, fnd.css, fnd.js, xb.css, xb.js, fndNN.js, build_fnd.py, labs.json, build.py, build_all.py, rebuild_all.py, tests/
│   │   ├── Study-Guides/                 the PDF pack (from the CBSE Student Support Material)
│   │   │   ├── AppliedMaths_XI_Complete_Study_Guide.pdf     (150 pp, detail)
│   │   │   ├── AppliedMaths_XI_Topic_Cheat_Sheets.pdf       (26 pp, cheat)
│   │   │   ├── AppliedMaths_XI_One_Glance_Formula_Summary.pdf (5 pp, quick)
│   │   │   ├── chapter-pdfs/chNN_{detail,cheat,quick}.pdf
│   │   │   └── src/  SPEC.md, render.py, style.css, build_pdfs.py, frag/*.html, generators/
│   │   ├── Statistics-Revision/          Pearson vs Spearman sheet + Excel workbook (+ links to the stats guide)
│   │   ├── Functions/                    README with links to the Functions learning sheet & booklet (other chat); the lab is F7 in Labs/foundation-labs/
│   │   └── reference/                    AppliedMathematics_XI_2026.pdf (the CBSE book, 426 pp) + extracted .txt — both LOCAL ONLY, git-ignored
│   ├── Business-Studies/             PDF pack, same format as Accountancy (§6b)
│   │   ├── BusinessStudies_XI_Complete_Study_Guide.pdf / _Chapter_Cheat_Sheets.pdf / _One_Glance_Revision.pdf
│   │   ├── chapter-pdfs/chNN_{detail,cheat,quick}.pdf, prac_{detail,quick}.pdf
│   │   └── src/  SPEC.md, render.py (PyMuPDF, no poppler), style.css (copy of Accountancy's), build_pdfs.py, frag/*.html
│   └── Accountancy/
│       ├── Accountancy_XI_Complete_Study_Guide.pdf / _Chapter_Cheat_Sheets.pdf / _One_Glance_Revision.pdf
│       ├── chapter-pdfs/
│       ├── src/  SPEC.md, render.py, style.css, build_pdfs.py, frag/*.html, sample_components.html
│       └── Labs/                         interactive HTML labs (see §7b; sister of the Applied Maths labs)
│           ├── Accountancy_Lab_Complete.html     hub + all 11 labs (Units 1–3 + Part C), 632 worked examples
│           ├── chapter-labs/*.html               one file per lab (built output)
│           └── src/  SPEC.md, labs.json, acckit.js, acc.css, accNNNN.js, build.py, build_all.py, rebuild_all.py, tests/
├── Accounting-Universe/       ← business simulator on one accounting engine (Class 11 now; Class 12 + general later), see §12
└── Accountancy-Master/        ← "Accountancy Learning App": practice and exams, Accountancy Class 11 + 12 (Next.js), published at accountancy/, see §13
```

Not in this repo (made in other chats, live in Claude; see `CBSE-11/Applied-Maths/Functions/README.md` and
`Statistics-Revision/README.md` for links and the exact place to drop downloaded copies):
Functions Learning Sheet, Domain–Codomain–Range booklet + proposal, Descriptive Statistics Study & Revision Guide (PDF).
(The Descriptive Statistics lab IS in the repo, under `Labs/other-labs/`; the Functions lab was rebuilt as foundation lab F7.)

## 3. Environment

- Python 3 with `playwright` (Chromium), `openpyxl`, `Pillow`; poppler-utils (`pdfinfo`, `pdftoppm`, `pdftotext`).
  `pip install playwright openpyxl pillow && python -m playwright install chromium`.
- Fonts for the PDFs: **Inter**, DejaVu Sans, **Noto Color Emoji** (headings use emoji such as 🧠 🪤 💡 ✅).
  Missing fonts change line breaks and page counts; install them before regenerating.
- The HTML labs load Google Fonts (Bricolage Grotesque, IBM Plex Sans/Mono) and fall back to system fonts offline.
- Older notes/SPECs mention absolute paths like `/home/claude/am/...`, `/home/claude/acc11/...`,
  `/home/claude/labs/...`. Map them: `am/` → `CBSE-11/Applied-Maths/Study-Guides/src/`, `acc11/` →
  `CBSE-11/Accountancy/src/`, `labs/` → `CBSE-11/Applied-Maths/Labs/src/`, `am/book.txt` →
  `CBSE-11/Applied-Maths/reference/AppliedMathematics_XI_2026.txt`. Scripts in this repo are path-relative.

## 4. Non-negotiable quality rules (apply to everything)

1. **Correctness over speed.** Every number in every example, answer key and table is recomputed in Python
   before it is written. Accounting illustrations must balance (ledgers, TB, balance sheets, BRS, depreciation).
2. **Follow the book's notation and method** (CBSE marking follows the book). If the book is wrong, use the
   correct maths/answer and **flag it** ("the book key prints …"). Never silently copy a wrong key.
   Master list of book errors for Applied Maths: `Study-Guides/src/frag/errata.html` (also printed as the
   appendix of the Complete Study Guide); each lab's Formula sheet tab has a "Where marks are lost → Book slips" line.
3. **Look at the output.** Render PDFs to PNG (`--png`) / screenshot HTML at 1280 px and 390 px and actually
   view them: no overflow, no overlapping SVG labels, no broken symbols, no big empty gaps.
4. **Same format as before.** Reuse the existing CSS components, layouts, colours and file names. Do not edit
   `style.css`, `render.py` or `kit.css`/`kit.js` casually; a change there re-flows every document/lab — if you
   must, rebuild and re-check everything that uses it.
5. Student-friendly writing: definitions, numbered method steps, worked examples covering every question type
   (MCQ, Assertion–Reason, case study, competency-based), memo/trap/tip boxes, self-check with answers, recap.
6. Unicode maths symbols are fine (∈ ∪ ∩ ≤ ≥ √ π θ Σ), but in the PDF fragments use `<sup>`/`<sub>`, never
   Unicode superscript digits (²,₁) — see SPEC. (The HTML labs do use ² ³ ₂ freely.)
7. Do not copy copyrighted text verbatim (T.S. Grewal, ICAI study material): write original explanations and
   illustrations in the same style. The CBSE Student Support Material is the source of truth for Applied Maths.
8. **Every Notes example states its full question** (owner, 2026-12-06): all the data, every sub-part the solution
   answers, MCQ options, Assertion and Reason in full plus the A–R options. Never just a label ("Case 11 – Bank HQ…") with
   answers; the student must not need the Book answers page to know what was asked.
9. **Never drop a figure a question depends on** (owner, 2026-12-07): book graphs, diagrams, pictures and tables in a
   question (Book answers or Notes) are shown with it — tables as `<table>`, pictures redrawn as original SVG (never the
   book's image) by a re-runnable `generators/bookfigs_chNN.py` using `qfig.py` (`<div class="fig qfig">` after the
   question line, outside `.sol`). See `site/BOOK-ANSWERS.md` rule 7.
10. **Every step is explained "to the root"** (owner, 2026-12-07): every worked solution (Notes examples and Book answers, Maths
   Class 11 first, then Class 12) has 💡 Why notes wherever a step jumps (which rule, the missing mini-step, with this question's
   numbers): `<details class="why"><summary>Why take 3 out?</summary><div class="wt">…</div></details>` on its own line right
   after the step, never inside a `<p>`. Tap to open on the web; `render.py` prints them open in the PDFs. Notes are INSERTED,
   never a rewrite: `py -3.10 tools/check_why.py FRAG… [--list]` removes them and compares with git HEAD byte for byte, checks the
   structure and lists worked blocks that still have no note. Sample: `ch07_answers.html` `cyp-7-4-q4`.

## 5. Applied Maths PDF pack (Study-Guides)

- Full spec: `Study-Guides/src/SPEC.md` (component vocabulary, chapter→unit→theme table t1..t7, skeleton,
  quality bar). Three fragments per chapter in `src/frag/`: `chNN_detail.html` (5–12 pp, everything examinable),
  `chNN_cheat.html` (≤ 2 pp, 2-column cards), `chNN_quick.html` (≤ ½ page, formulas only). Plus `cover_*`,
  `toc_detail`, `prac_detail/quick` (internal assessment), `errata.html` (appendix).
- Build: `cd CBSE-11/Applied-Maths/Study-Guides/src`
  - `python3 build_pdfs.py all [--png]` → the 3 combined PDFs. Order: detail = cover, toc, ch01–ch16, prac, errata;
    cheat = cover, ch01–ch16; quick = cover, ch01–ch16, prac.
  - `python3 build_pdfs.py chapter 7 [--png]` → one chapter's three PDFs in `chapter-pdfs/`.
  - Low level: `python3 render.py detail|cheat|quick OUT.pdf FRAG… [--png DIR] [--title "Footer"]`.
  - Contents page numbers are typed in `toc_detail.html`: when a chapter's page count changes, rebuild that chapter, run
    `python toc_pages.py` (sets them from `chapter-pdfs/`), fix the "NNN pages" total, then `build_pdfs.py all` (198 pp on 2026-12-07, with the 💡 Why notes printed open; the errata appendix has no chapter PDF, it is 2 pp). PDFs are built with the Anaconda `python` (PyMuPDF), not `py -3.10`.
- `src/generators/` = helper scripts used to make some fragments (SVG plot helpers `svgplot.py`/`svgh.py`,
  `figs7.py`+`build7.py` for Ch 7, `gen_ch3/4/5.py`, `chNN_*.src.html` templates with `{{FIG}}` slots,
  `build.py` for Ch 11–12). Their hard-coded paths point at the old workspace; edit paths before re-running.
  Normally edit the fragment HTML directly.
- Unit marks (2026-27, theory 80): I 10 · II 18 · III 12 · IV 10 · V 10 · VI 15 · VII 5.

## 5b. Revision flashcards (every Class 11 subject; Maths 2026-12-07, Accountancy / BST / Economics 2026-12-09)

Revision cards for the student: the front asks for a formula, rule, definition, list or difference; tap to flip and see the
answer, one sample question with a worked solution (a verified Notes example), the Notes' own figure when one helps, one trap
line, and links to that topic in the Notes and to the chapter lab. One deck folder per subject, all built by one engine:

| Subject | Folder | `fc:` id | Cards (trap) | Gaps | Quick-fire |
|---|---|---|---|---|---|
| Applied Maths | `CBSE-11/Applied-Maths/Flashcards` | `maths11` | 568 (108) | 172 | 198 (Maths labs' trainers) |
| Accountancy | `CBSE-11/Accountancy/Flashcards` | `acc11` | 584 (108) | 127 | 595 (Accountancy labs' drills) |
| Business Studies | `CBSE-11/Business-Studies/Flashcards` | `bst11` | 309 (58) | 74 | — |
| Economics | `CBSE-11/Economics/Flashcards` | `eco11` | 378 (67) | 87 | — |

Plan and value ranking of the extra tools: `CBSE-11/Applied-Maths/Flashcards/docs/revision-tools-plan.md`.
- **Engine** `tools/flashcards/{build_cards,print_cards,test_cards}.py --deck <folder>`; each folder has `flashcards.json`
  `{id, section (Study Hub section: site/read/<section>/, catalog, library), frag (Notes fragments folder), title (print footer)}`.
  Maths keeps thin wrappers in its `src/` and `tests/` (same commands as before).
- Modes besides the flip cards (all use the same topic picker and the same `k` boxes): **quick-fire** (`deck/which.js`, GENERATED by
  the subject's `src/import_which.py` from its labs' trainer / `mkDrill` data; item ids are a hash of set + question; 2–4 options;
  an item's own options are shuffled once at import; a miss returns 4 questions later); **Spot the mistake** (cards with
  `kind: 'trap'`: `h.trap(id, topic, h.work(question, lines), slip, correct)`, one realistic slip from the Notes' 🪤 / Trap boxes);
  **Fill the gap** (`GAPS = {card id: exact piece of its a}` in `chNN.py`, the build checks the piece occurs once and keeps tags
  whole); **⏱ 10-minute sprint** (`kind: 'sprint'`: missed, then due and new cards, two cards to one quick-fire question;
  `sess.left` counts down only while the round is on screen). **Printable cards**: `print_cards.py` → `<folder>/print/Flashcards_chNN.pdf`
  + `_All.pdf` (8 cards a sheet, answers on the next page mirrored for long-edge duplex; text shrinks to fit, down to 6.5 pt, or
  the build stops); rerun after any deck change; linked from the setup page (`FC_CFG.print`).
- Player (shared): `site/flash/flash.js` + `flash.css` (Hub tokens, light/dark from `hub:theme`). Deck page `<folder>/index.html`
  (`FC_CFG`: id, chapters and units, links, `words` = the subject's wording for the gap / quick-fire modes). Topic picker, Random mix
  / In book order / Only cards I missed, 10 / 20 / All, resume after a reload, end-of-round review. Progress in `localStorage`
  `fc:<id>` (`sel`, `mode`, `len`, `k` = per-card box 0–5 with due day, `sess`). Box rule: "I knew it" → next box, back after
  0/1/3/7/14/30 days; "Not yet" → box 0 and the card returns 4 cards later in the round. Theory answers use `<ul class="ls">`
  (bold head word per point), `<table class="cmp">` (≤ 4 short columns, must fit 390 px), `<div class="lt">` (a definition),
  `<span class="mn">🧠 …</span>` (memory line); journal entries `h.je(dr, cr, narr)` (`table.cmp.je`, asserts Dr = Cr).
- Content: `<folder>/src/chNN.py` (Python). Numbers are computed and tied to the Notes with `h.near(value, printed)`; theory facts,
  list items and MCQ / A–R answers are tied with `h.cite(frag, phrase, …)` (phrase must occur in the Notes' plain text, case,
  spacing and tag-left spaces before punctuation ignored); `h.fig(frag, n, has)` takes the n-th figure of a fragment and asserts its
  caption; Maths also `h.lim` / `h.dif`. Card ids are permanent (progress is stored under them). The checker rejects the bare words
  None / nan / inf / undefined, Unicode superscript digits and unbalanced tags.
- Build: `py -3.10 tools/flashcards/build_cards.py --deck <folder> [--only NN]` → `deck/chNN.js` (generated) + the deck list in
  `index.html` (only without `--only`); it says when `site/library.json` (section → chapters → apps → "Revision flashcards" /
  "Formula flashcards" → `routes`/`what`, plus the big card in `labs`) needs a chapter; then `py -3.10 tools/build_site.py`.
- Test: `py -3.10 tools/flashcards/test_cards.py --deck <folder> [--shots] [--only NN]` (every card front and back at 1280 and
  390 px, links, rating, requeue, random / missed / trap / gap rounds, every quick-fire question with keys and resume, the sprint
  clock, `#ch=N`, the print links). `--only NN` tests one chapter on a temporary page `_only_chNN.html` (git-ignored). Must print
  "all checks passed". Commit prefixes `am:` / `acc:` / `bst:` / `eco:` (engine and player: `site:`).
- Known Notes slip kept off the cards: Accountancy Ch 7 A–R 2 (the PDF key prints (D); both statements are false).

## 6. Accountancy PDF pack

- Spec: `CBSE-11/Accountancy/src/SPEC.md` (syllabus 2026-27 incl. exclusions, chapter list in T.S. Grewal order,
  accounting formats: journal `table.jt`, ledger/T-account `table.tacc` with `.drcr` header, `tr.tot`, Indian digit
  grouping, To/By, c/d–b/d). Component samples: `src/sample_components.html`.
- GST: rates rationalised from 22 Sep 2025 to mainly 5 % / 18 % (40 % luxury/sin); use those; note older 12 %/28 %.
- After changing any fragment (here or in §5), also run `py -3.10 tools/build_site.py` so the Study Hub reading
  pages (`site/read/`) match the PDFs (§11).
- Build: `cd CBSE-11/Accountancy/src && python3 build_pdfs.py all [--png]` (detail = cover, toc, ch01–ch20, prac;
  cheat = cover, ch01–ch20; quick = cover, ch01–ch20, prac) or `build_pdfs.py chapter 13`.

## 6b. Business Studies PDF pack (2026-11-28)

- Spec: `CBSE-11/Business-Studies/src/SPEC.md` — CBSE 054 syllabus 2026-27 mapped to the 11 NCERT chapters (marks are
  printed for unit pairs: Units 1–2 = 16 (Ch 1, 2, 7), 3–4 = 14 (Ch 3, 4), 5–6 = 10 (Ch 5, 6), 7–8 = 20 (Ch 8, 9),
  9–10 = 20 (Ch 10, 11), project 20), what each chapter examines and what is marked "Not in 2026-27 syllabus — read once",
  answer-writing rules (heading + explanation, quote the line in cases, Basis tables). Model chapter: `frag/ch01_*`.
- Sources: NCERT *Business Studies — Class XI* (reprint 2026-27) text in `_inputs/ncert-kebs1/` and the CBSE curriculum
  text in `_inputs/cbse-syllabus/` (both git-ignored). Write original words; facts that change (MSME limits, GST, Companies Act)
  are given as current in 2026-27, with a "Book note" where the NCERT reprint differs.
- Same `style.css` and components as Accountancy (themes t1–t5 by unit pair, t7 project). `render.py` uses PyMuPDF for page
  counts and previews and loads Inter/Poppins from Google Fonts while printing; run it with the **Anaconda `python`**
  (it has playwright + PyMuPDF): `cd CBSE-11/Business-Studies/src && python build_pdfs.py all [--png]` (two passes: the
  contents page `toc_detail.html` is regenerated with real page numbers) or `python build_pdfs.py chapters`.
- Then `py -3.10 tools/build_site.py` for the Study Hub reading pages (section id `bst`, accent `a1`).

## 6c. Economics XI PDF pack (2026-11-28)

`CBSE-11/Economics/` — same build as Business Studies (§6b): `src/SPEC.md` (CBSE 030 2026-27 scope per chapter, marks:
Units 1–2 = 15, Unit 3 = 25, Units 4/5/6/7 = 4/14/14/8, project 20), `render.py`, `build_pdfs.py`, `frag/`. Hub chapters
1–8 = NCERT *Statistics for Economics* Ch 1–8; 9–13 = NCERT *Introductory Microeconomics* Ch 1–5 (NCERT prints it as a
Class XII book, CBSE examines it in Class XI); each chapter's sub-line names the book chapter. Sources in
`_inputs/ncert-kest1/` and `_inputs/ncert-leec2/`. Every numerical was computed in Python and every diagram drawn from
computed coordinates (the helper scripts lived in a temporary scratchpad; edit the fragments directly from now on).
Hub section id `eco11` (accent a3). Build: `cd CBSE-11/Economics/src && python build_pdfs.py all [--png]`.

## 6d. Business Studies XII PDF pack (2026-11-28)

`CBSE-12/Business-Studies/` — same build as Class 11 (§6b); `src/SPEC.md` lists only what differs (CBSE 054 Class XII
scope; marks Units 1–2 = 16, 3–4 = 14, 5–8 = 20, 9–10 = 15, 11–12 = 15, project 20; case-heavy exam style). Chapters 1–8 =
NCERT Part I (Principles and Functions of Management, `_inputs/ncert-lebs1/`). **Part B (chapters 9–12: Financial
Management, Financial Markets, Marketing, Consumer Protection) waits for NCERT Part II (`lebs2dd.zip`)**; `build_pdfs.py`
already lists them and skips missing fragments, and the contents page shows only built chapters. Hub section `bst12`
(its `planned` line says Part B is coming).

## 6e. Economics XII PDF pack (2026-11-28)

`CBSE-12/Economics/` — same build as Class 11 Economics (§6c); `src/SPEC.md` lists what differs. Hub chapters 1–6 =
NCERT *Introductory Macroeconomics* Ch 1–6 (`_inputs/ncert-leec1/`); 7–14 = NCERT *Indian Economic Development* Ch 1–8
(printed as a Class XI book, examined in Class XII; `_inputs/ncert-keec1/`). Marks: Units 1–5 = 10/6/12/6/6, Units 6/7/8 =
12/20/8, project 20. India's data (GDP new 2022-23 base, RBI rates, Union Budget 2026-27, BoP, PLFS 2025, UDISE+/AISHE,
WDI/HDR for the neighbours) were verified online on 28 Nov 2026 and are dated in the text — refresh them each year.
Hub section `eco12`. Parallel writers must each use their own scratch folder (two shared one and overwrote each other's
scripts; the fragments were checked afterwards).

## 6f. Applied Maths XII — PDF pack + labs (2026-12-05, chapter by chapter)

`CBSE-12/Applied-Maths/` — same pack and same lab kit as Class 11 (§5, §7). Built chapter by chapter; on 2026-12-05 the owner
said not to wait for "continue" between Class 12 chapters (pushing still needs "Push it"). Every chapter gets Notes, Cheat sheet, One-glance, Book answers and a lab with all Class 11 lab features
(interactive tabs, "Which method?" trainer, every book example + exercise with step reveal, "+ random problem" per topic,
quiz bank, formula sheet with "Where marks are lost" and "Book slips").
- `Study-Guides/src/SPEC.md`: sources (book local only; `_inputs/am12/book.txt`; syllabus `_inputs/cbse-syllabus/am.txt`),
  the scope rule (book-only topics go in a final "Beyond the 2026-27 syllabus" section with the "Not in 2026-27 exam" pill;
  Book answers still answer every exercise), chapter ↔ book-unit table, known out-of-syllabus topics. Theme `t8` (fuchsia)
  was added to the shared Class 11 `style.css` for Unit VI only.
- PDFs: `cd CBSE-12/Applied-Maths/Study-Guides/src && python build_pdfs.py chapter N --png` then `python build_pdfs.py all`
  (Anaconda python; uses the Class 11 `render.py`; combined books hold the chapters that exist so far).
- Labs: `CBSE-12/Applied-Maths/Labs/src` (`build.py`/`build_all.py` read the kit from `CBSE-11/Applied-Maths/Labs/src`;
  lab ids `xiiNN` so progress keys never clash with Class 11; combined file `Applied_Maths_XII_Lab_Complete.html`, key
  `xiihub:last`). `PYTHONUTF8=1 py -3.10 rebuild_all.py [xiiNN] --test`.
- Done: **Ch 1** Numbers, Quantification & Numerical Applications — lab `xii01` (12 tabs, 130 book questions, 10 generators,
  34 quiz questions; extras φ/τ/σ/μ, partnership, FCFS/SJF marked not examined). Lab-local checkers: `chkX` (mixed numbers,
  "3 h 25 min"), `chkNums` (ordered list), `chkRatio`, `chkOpt` (a–d / i–iv), `chkSign`, `chkRel`, `chkIneq`/`chkIneqZ`, `chkTime`, `chkYN`.
- Done 2026-12-06: **all 10 chapters + practical**. Labs (`labs.json` order = hub order): xii02 Matrices_Determinants, xii03
  Differentiation_Applications, xii04 Integration_Applications, xii05 Differential_Equations, xii06 Probability_Distributions,
  xii07 Inferential_Statistics, xii08 Time_Series, xii09 Financial_Mathematics, xii10 Linear_Programming (`*_Lab.html`); each
  has "(extra)" topics with the NOT badge for out-of-syllabus book parts (Ch 3 optimisation: cost/revenue/profit only).
  Fragments: `chNN_detail/cheat/quick/answers`, `prac_detail`/`prac_quick` (book Unit 9; `build_pdfs.py prac`), `cover_*`,
  `errata.html` (book slips for Ch 1–10 + practical; add new ones before `<!-- ERRATA:NEXT -->`), `toc_detail.html`
  (written by `src/gen_toc.py` from the built guide; after any page-count change run `build_pdfs.py all`, `gen_toc.py`, `build_pdfs.py all`).
  Combined: Complete Study Guide 197 pp (with the 💡 Why notes), Topic Cheat Sheets 21 pp, One-Glance 4 pp.
- Hub section `maths12` in `site/library.json` (labsDir + `alsoRead.errata`); rerun `tools/build_site.py` after fragment changes.
- Foundation labs (2026-12-06): `labs.json` also lists Class 11 foundation labs as `std` entries whose `html` points into
  `CBSE-11/Applied-Maths/Labs/` (fnd02 "Foundation for Ch 1, 9", unit I; fnd01 "Foundation for Ch 2–5", unit II; fnd07 "Ch 3–5", unit III; fnd06 "Ch 3–5", unit III; fnd05 "Ch 6", fnd04 "Ch 6–7" and dslab "Ch 6–8", unit IV; fnd03 "Ch 1, 10", unit VIII).
  They are built and tested on the Class 11 side; `build_all.py` only embeds them. `tests/testAll.py` clicks through std labs.

## 11b. Hub navigation: class → subject (2026-11-28)

Every section in `site/library.json` has `"class"` ("11" | "12") and `"subject"` (acc | bst | eco | maths). The library
shows a class switch (Class 11 / Class 12) and the subject tabs of that class; one subject page at a time
(`site/app.js` `open()`, `window.HUB_OPEN(cls, subj)` or `HUB_OPEN(sectionId)`; address `#c11-acc`; remembered in
`hub:class` / `hub:subj`). A subject not written yet is a section with `"planned": "…"` (shown as "Coming next", with
"soon" on its tab); Accountancy's Learning App is a `labs` entry with `"app": true`, drawn as its own banner above
"Study notes, labs and simulations"; `"moreTitle"` shows `more` as an open list (the Class 12 Learning App topics).
Section ids today: maths, acc (11), acc12, bst (11), eco11, bst12, eco12 — new subjects for a class reuse this
pattern (`CBSE-12/<Subject>/…`, section id like `bst12`). The home page's road has one stop per class listing its
subjects with their state, the hero has "Class 11 / Class 12" buttons, and the subject cards open the subject in the
chosen class.

## 7. Interactive labs (CBSE-11/Applied-Maths/Labs)

### What a lab is
One **self-contained offline HTML file** per chapter group, built from shared `src/kit.css` + `src/kit.js` + a
lab file `src/labNN.js`. Design tokens/fonts come from the Descriptive Statistics Lab (light + dark theme via
CSS variables). Progress is saved in `localStorage` as `<labid>:solved`, `<labid>:quizbest`, `<labid>:tab`.

| id | file | Chapters | examples |
|---|---|---|---|
| lab01 | Numbers_Binary_Logs_Lab.html | Ch 1 | 60 |
| lab02 | Daily_Life_Maths_Lab.html | Ch 2 | 85 |
| lab03 | Logical_Reasoning_Lab.html | Ch 3 | 50 |
| lab0405 | Sets_Relations_Lab.html | Ch 4–5 | 59 |
| lab06 | Sequences_Series_Lab.html | Ch 6 | 51 |
| lab07 | Calculus_Limits_Derivatives_Lab.html | Ch 7 | 65 |
| lab0809 | Counting_Probability_Lab.html | Ch 8–9 | 82 |
| lab1012 | Dispersion_Correlation_Regression_Lab.html | Ch 10–12 | 69 |
| lab13 | Interest_Annuities_Lab.html | Ch 13 | 44 |
| lab14 | Tax_Utility_Bills_Lab.html | Ch 14 | 48 |
| lab1516 | Lines_Circles_Parabola_Lab.html | Ch 15–16 | 59 |

Plus one **standalone lab** from another chat (`"std": true` in `labs.json`, file in `other-labs/`). They are not
built from the kit and have no `labNN.js`/test of their own; `build_all.py` embeds the finished HTML whole into the
combined file's viewer iframe and gives it a hub card (progress read from the lab's own `localStorage` keys):

| id | file | Shown under | Progress keys |
|---|---|---|---|
| dslab | other-labs/Descriptive_Statistics_Lab.html | Unit V, "Foundation for Ch 10–12" | `dsl-tab` |

If it is updated in its own chat, drop the new file over the old one and run `rebuild_all.py`. Keep (or re-add) its last line
`<script src="../../../../site/labnav.js"></script>` before `</body>`: it gives the lab its Study Hub links (see §11).

`src/labs.json` holds each lab's title, subtitle, unit, tab list, blurb and test file. **It is the single source
of truth for building** — add new labs there (order in the file = order of cards within a unit).

### Foundation labs — the standard (2026-12-06)
Owner's request: a foundation lab for every topic, as a standard, giving at least the value of the Functions lab. Plan
(approved, one at a time, wait for "continue"): **F1 Algebra & Exponents Toolkit** (built), **F2 Ratio, Proportion & Percentage** (built),
**F3 Coordinate Plane, Lines & Inequalities**, **F4 Counting & Chance Basics**, **F5 Sets, Venn & Logic Language** (all three built 2026-12-06).
Upgrade plan (approved 2026-12-06, owner: "every concept an animation or simulation, a dropdown of many examples with
step-by-step solutions, and a commerce use for every topic"; attached ideas used as ideas only): **F6 Limits & Continuity** (built) →
**F7 Functions, Domain & Range** (built: the other-chat lab rebuilt to this standard, all 13 of its sections kept) → upgrade **F1** (done) and **F2** (done)
(dropdowns + commerce cards) → build F3–F5 the same way (done) → upgrade the chapter labs (Class 11: 11, Class 12: 10; done 2026-12-06, see "Chapter labs upgraded" below).
  Owner, 2026-12-06: no "continue" gate for this plan; parallel work is fine; commit/push only on "Push it".
- Built from `kit.css`+`fnd.css`, `kit.js`+`fnd.js`+`fndNN.js` by `build_fnd.py fndNN.js "Title" "Sub" ../foundation-labs/Out.html`
  (`rebuild_all.py` does it for `labs.json` entries with `"fnd": true`; they are also `"std": true`, so the combined file embeds
  them whole). Output in `foundation-labs/`; Class 12 lists the same file in its own `labs.json` (§6f).
- `fnd.js` = the foundation layer on top of the kit: `setupFoundation({id, ready, groups:[[groupName, [[id, label], …]], …]})`
  (numbered side menu in groups with ✓ for visited and ★ for a drill streak of 5; chip row under 900 px; pager), `tryIt`
  (predict-before-you-look MCQ), `defDrill(key, [generators])` + `drillMount` (endless drill: score, streak, best, step reveal),
  `readyBox`/`readyMount` (readiness check → "Revise / OK" per section), `progressCards`, `hubLink` (repo-root links),
  `plane()` (SVG coordinate plane). Checkers: `chkAlg(fn, 'factored'|'expanded'|null, vars)` (same expression at sample
  points, form enforced), `chkNums(target, ordered)` (lists, "x = 0 or x = 1", ±), `chkLetter`, `chkSurd`.
  Keys: `<id>:visited`, `<id>:ready`, `<id>:drill:<key>`, plus `solved`/`quizbest`/`tab`.
- Standard sections: Start (three "stuck" stories from real chapters, big idea, readiness check, progress cards) → one section
  per tool (big idea, playground that shows its working, Try it, endless drill, traps) → **Bridge** (where each tool appears
  in Class 11/12 chapters, with Notes and lab links) → Exam questions (40, step reveal, "+ random" from drills) → Quiz (40+)
  → Formula sheet & traps (+ Book slips line).
- `labs.json` entry: `std`, `fnd`, `js`, `html`, `pill` (short name for the chapter pills, e.g. "Algebra basics"; fnd07 =
  "Functions basics", dslab = "Stats basics"), `prog {visited, best, total}`, `keys`, `test`.
- Test `tests/testF01.py`: exam answers recomputed in Python; 120 items per drill solved independently (regex per question
  shape) and checked against the lab's answer; own answer accepted, wrong rejected; readiness, try-it, streak, quiz, bridge
  links on disk; 390 px overflow. Must end with every list empty.
- F1 (`fnd01`): 14 sections — index laws, surds, exponential equations & logs, expanding, factorising, rearranging, linear,
  simultaneous, quadratic, completing the square, bridge; 40 exam questions, 47 quiz, 10 drills. Class 11 Ch 1, 6, 7, 13,
  15–16 and Class 12 Ch 2–5. **Upgraded 2026-12-06** (block `F1 UPGRADE` before `setupFoundation` in fnd01.js): every tool section
  has an example dropdown `xbox('f1<sec>')` under its playground (154 fixed examples: Core skills · Commerce · Exam, plus "New" from
  its drill via `f1Gen`) and a "Commerce in action" panel (`F1BIZ`, 3 cards). `XI(t, tag, q, steps, chk, {set | bl, biz})`: `set` =
  {control id: value} applied in order with an input event (`f1Load`), `bl` = balance state for Section 7. `chk` is the problem in
  SymPy terms; `tests/verifyF01.py` (run by testF01.py with a SymPy python) recomputes every example and checks the last step shows it.
- F2 (`fnd02`, pill "Ratio & % basics"): 14 sections — ratios, proportion & unitary method, percentages, % change, profit/
  discount/GST, speed, work & pipes, weighted average & alligation, SI/CI, CAGR & depreciation, bridge (also Accountancy Ch 12,
  15 and Economics Ch 7, 10); 40 exam questions, 47 quiz, 10 drills. Class 11 Ch 2, 13, 14 and Class 12 Ch 1, 9.
  Its generators return `kind` + `p` (only the numbers printed in the question); `tests/testF02.py` solves every kind from `p`
  and checks each `p` number is in the question (1,500 items). Options are written right-answer-first and shown shuffled
  (`mixQ`/`tryM` in fnd02.js) — keep that for try-its and the readiness check in F3–F5.
  **Upgraded 2026-12-06** the same way as F1 (block `F2 UPGRADE`, `F2X`/`F2BIZ`/`f2Load`/`f2Gen`, xbox ids `f2<sec>`): 139 fixed
  examples, 13–15 per tool section, each `set` loads the playground (selects before values; `agM` is a 0–1000 position between the two
  prices, `tkT` 80 = the meeting time). `chk` = {n, v} · {nl: [...], v: [...]} · {b, s}; a percentage may be keyed as a fraction
  (v 0.16 for "16%"). `tests/verifyF02.py` (SymPy) recomputes every example; testF02.py loads each one and checks its controls.
- **`xb.js` + `xb.css`** (2026-12-06, the new standard, loaded by `build_fnd.py` after `fnd.js`): `xbox(id, {items, gen, load, label,
  preGen})` = dropdown of worked examples grouped by tag (Book · Commerce · Exam · New; ◀ ▶, "+ 5 new examples"); picking one
  shows the question, a "Commerce in action" box (`biz`), loads it into the section's animation (`load(item, root)`) and reveals the
  steps one at a time. `bizCard(title, html, tag)` = commerce card (`.bizgrid` of them per section); `player(id)` + `playLoop(id, secs,
  frame)` = Play/Pause + scrub. CSS: `.scene` (graph + side panel, one column under 760 px), `.atw` (scrolling wrapper for `.atab`
  tables), `.lights`. Every section of a new or upgraded lab: animation/simulation + example dropdown + commerce cards.
- F6 (`fnd06`, pill "Limits basics", `Limits_Continuity_Lab.html`): 15 sections — approaching a value, left & right, algebra of limits,
  0/0 (factorise, rationalise, zoom), xⁿ−aⁿ, eˣ and log limits, limits at infinity (long run), continuity (three lights), find k,
  breaks (tax slabs, tariffs, scanner), derivative as a limit (secant → tangent), bridge (Class 11 Ch 7, 13, 14; Class 12 Ch 3–5, 9;
  Economics Ch 11–12); 112 dropdown examples (64 book, 31 commerce, 17 exam), 42 exam questions, 45 quiz, 11 drills. Class 11 Ch 7,
  Class 12 Ch 3–5. Graph helpers in fnd06.js: `planeT` (per-axis nice ticks), `curve` (lifts the pen at a jump), `autoWin`
  (percentile window around a, always shows f(a)), `limScene`/`sceneBox`. Example data `d` = {fx | pw [[expr, cond]], a, side, win, …},
  answers `res` = {lim|'DNE', L, R, val, cont, k, breaks, der, inf}. Kit/fnd/xb already declare `fr`: use another name (`frac`).
  Strip tags with `/<[a-zA-Z\/][^>]*>/g`, never `<[^>]+>` (printed conditions contain "<").
  `tests/testF06.py` has its own parser and recomputes every limit (Richardson one-sided limits), value, continuity, k, break list
  and derivative from `d`, checks printed formulas appear in the question, 1,650 drill items, the UI, and 390 px for every example.
- F7 (`fnd07`, pill "Functions basics", `Functions_Domain_Range_Lab.html`, 2026-12-06; replaces the other-chat
  `other-labs/Functions_Domain_Range_Lab.html`, removed): 19 sections — symbols & intervals, relations vs functions, function
  machine (GST machine), domain, real-life domain, horizontal-line range, tracking a set through steps, solve for x, quadratics
  (vertex), standard functions, shifts & stretches (+ even/odd), combine & compose, inverse, calculus preview, bridge (Class 11 Ch 4–5,
  7, 13, 15–16; Class 12 Ch 3, 10; Economics Ch 10–11; Accountancy Ch 15); 224 dropdown examples (105 book, 62 commerce, 47 exam, 10 vertical-line graphs) + generated ones, 54 exam questions, 50 quiz,
  16-item readiness check, 13 drills. Class 11 Ch 7 and Class 12 Ch 3–5. Set helpers in fnd07.js: `Iv`, `fmtSet`, `parseRS`, `S_`,
  `chkRS`, `shiftS`, `scaleS`, `inter`; formula reader `fnOf`/`toJS` (wraps a bare argument: `log x` → `log(x)`). Item shape
  `I(t, tag, d, res, q, steps, biz)`, drill items `DQ(item, answer fields)`.
  `tests/testF07.py` (Playwright, py -3.10) checks every dropdown example, exam question (typed/alt/wrong), 120 items per drill, the UI
  and 390 px, dumps `shotsF07/claims.json` and runs `tests/verifyF07.py` with a SymPy python (Anaconda; py -3.10 has none): its own
  parser, natural domains by walking the expression, ranges by `function_range` (signs folded into |x| pieces with `piecewise_fold`,
  else SymPy hangs on −|x|), numeric fallback for [x]. Book slips: range of aˣ printed "R" (is (0, ∞)); Ex 7 prints "x > 0" (domain [0, ∞)). Range of 1/(a² − x²) (2026-12-13, school-test type): examples in Sections 6–8 (two-piece range; the belt flips each piece of a set
  on both sides of 0), a `solve` drill generator, exam question x54, two quiz items; Class 11 Notes Ch 7 solves 1/(4 − x²) three ways with a graph.
- F3 (`fnd03`, pill "Lines basics", `Coordinate_Lines_Inequalities_Lab.html`, 2026-12-06): 16 sections — points & quadrants, distance,
  section formula / mid-point / centroid, area & collinearity, slope, parallel & perpendicular, forms of a line, general form & distances,
  where lines meet (break-even sliders, equilibrium scan line), inequalities in one variable (number line, flip slider), half-planes (dot
  rain), feasible region & LPP (corner table, profit sliders), bridge (Class 11 Ch 12, 15, 16; Class 12 Ch 1, 8, 10; Economics). 172 fixed
  dropdown examples (+ generated), 41 exam questions, 47 quiz, 12 drills, 13 readiness items. Class 11 Ch 15–16 and Class 12 Ch 10 (LPP).
  One builder per kind `BLD[kind](d)` → {res, steps} feeds the dropdowns (`mk`), drills (`DR`) and exam cards (`EX`); `lpSolve` = corner
  enumeration + a recession-direction test for unbounded regions. Checkers: `chkLine` (vars lower-cased: `chkEq` lower-cases input),
  `chkRatio`, `chkYN` (only a real yes/no counts), `chkNumsL` (accepts labelled answers such as "price ₹31, quantity 75"). Money charts
  use `planeU` (pad 44: `plane()` takes an optional `pad`, y labels then sit in the margin). `tests/testF03.py` solves every kind with
  Fractions, verifies printed lines by their conditions, LPPs by a big-box vertex search, 150 items per drill. Book slips: Ch 15 Ex 5
  sign slips, general-form proof (−C/B, −C/A), Case 12 (iii) 4x − 3y − 5 = 0, Case 14 (iii) (15/√13, 10/√13); Class 12 Ch 10 Ex 6
  (optimum B(20/19, 45/19)), Ex 8 (no maximum), Ex 10 (region empty), §8.5 (ii), Ex 8.6 Q7 (minimum −28 at (0, 14)).
- F4 (`fnd04`, pill "Counting basics", `Counting_Chance_Lab.html`, 2026-12-06): 17 sections — counting principle (AND ×, OR +),
  factorials, permutations, identical letters & restrictions, combinations (Pascal), P or C? (with an 18-item "Which tool?" trainer), sample
  space, relative frequency, probability by counting, complement/addition/odds, independent events & trees, conditional probability,
  expected value, bridge. 183 fixed examples (Book 83 · Commerce 49 · Exam 51), 44 exam questions, 45 quiz, 13 drills, 15 readiness items.
  Class 11 Ch 8–9, Class 12 Ch 6–7. `tests/testF04.py` brute-forces every count. Book slips: CYP 8.2 Q4 (²¹P₂ = 420, key 210), Ch 9 MCQ
  Q14 (45 %, key 30 %), Q20 (55/221, key 331/1326), CYP 9.2 "sure event" (sum ≤ 12, not < 12).
- F5 (`fnd05`, pill "Sets & logic basics", `Sets_Venn_Logic_Lab.html`, 2026-12-06): 16 sections — set language, subsets & power set,
  operations (live Venn shader + shading game), laws & De Morgan (law tester), two- and three-set counting, A × B, relations (arrow
  diagrams), and/or/not, if–then & contrapositive, all/some/no, syllogisms by Venn, bridge. 160 fixed examples (Book 74 · Core 34 ·
  Commerce 34 · Exam 18), 43 exam questions, 46 quiz, 12 drills, 14 readiness items. Class 11 Ch 3–5, Class 12 Ch 6. Helpers: `vennSVG`/
  `VG` (regions as bit masks), `sxParse`/`sxMask`, `cntSolve`, logic `lgParse`/`worlds`/`follows`; checkers `chkS`, `chkSX`, `chkSyl`,
  `chkN`. `tests/testF05.py` has its own set, Venn (exact linear solve) and logic engines. Offline the fallback mono font draws ∩ like
  "n": put set expressions in the body font. Book slips (Ch 4): Table 4.2 distributive law, n(P(∅)) = 1, whole numbers below 5 include 0,
  "{3} ∈ A" MCQ (c), "neither" 21 (key 79), A − B infinite, [0, 1] not {0, 1}, RBI case 70 (key 80), NEP case 110 (key 150), tests MCQ;
  Ch 5 x² = y² misses (x, x); Ch 3 Q12 (c), key (d).
- **Chapter labs upgraded (2026-12-06), all 21** (Class 11 lab01–lab1516, Class 12 xii01–xii10), same standard as the foundation
  labs: every concept tab has a "Watch it" `player`/`playLoop` animation whose last frame shows the chosen example's answer, an
  `xbox` example dropdown (≥ 10 fixed items: Book · Commerce · Exam, plus "+ 5 new" from the lab's generators; picking one loads
  it into the animation and, where possible, the tab's own widget) and 2–3 `bizCard`s ("Commerce in action"). Each upgrade is a
  block at the end of its `labNN.js`/`xiiNN.js` (lab-local helpers only; shared kit/xb files untouched).
  Every lab's test was extended: dropdown answers recomputed in Python, ≥ 50 generated items per dropdown, scene value = answer,
  step reveal, play/scrub, ≥ 2 bizcards, 390 px for every item. New book slips recorded in each lab's Formula sheet: Class 11
  Ch 4–5 (x² = y² misses (x, x)), Ch 10–12 (CYP 11.1 Q4 0.818, CYP 11.2 Q5 0.929, Case Study 2 0.959/0.964, CYP 12.1 Q3 totals
  impossible), Ch 13 (8 key/working slips, e.g. Q13 ₹2,85,900.56), Ch 14 (₹1.5 crore example total ₹48,79,680, Case Q20
  ₹1,34,160, Jaipur water bill ₹2,588.83, A–R Q24 (d)), Ch 15–16 (Case 12(iii), CYP 3(i) centre (−1, 2/3), CYP 5 −7x, CYP 4 data).
  Bugs fixed on the way: lab06 "which term" NaN for r < 0, lab0405 2ᵐ − 2ⁿ range, lab02 pipe-and-leak "undefined h", lab03
  ambiguous odd-one-out/code generators, lab1012 Pearson truncation (Ex 3 −0.767) and float noise in two-lines questions,
  lab1516 degenerate circle generator, xii02 singular commerce system. lab14 uses GST 5/18/40 % in new items (book 12 % items
  keep the printed rate with a 22 Sep 2025 note).

### Standard structure of every lab (keep it)
1. **Start** tab: eyebrow (chapter · unit), "big idea" box, map cards linking to every tab, "how to practise" list.
2. **Interactive tabs** (sliders, drag, step-by-step tables) — every widget shows its working, not just the answer.
3. A **"Which…?" trainer** (recognise the question type / formula): shuffled items `[question, answerIndex, why]`,
   score + streak, explanation after each.
4. **Worked examples** tab: all book examples/exercises/MCQs/case studies + "+ random problem" generators per topic.
   Each card: question → *Your answer* + **Check** → *Show Given & To find* → **Reveal next step** (one at a time)
   → *Show full solution*. Students try first; steps stay hidden until asked.
5. **Quiz**: `QZ.bank` of ~30 MCQ / Assertion–Reason / case questions; 10 random per attempt; explanation after
   each; best score saved.
6. **Formula sheet**: formula table + "Where marks are lost" + **Book slips** (errata) line.

### Example template contract (`buildEx` / `exCard` in kit.js)
A template function returns `{given[], find, steps[], ans, ansText, tol, ph, unit, check, proof}`.
- numeric answers: `ans` (number) + `tol` (relative; default 0.002; absolute 0.006 allowed when |ans| ≥ 1).
- non-numeric: `ans: NaN` + `check: fn(value) → 'ok' | 'no' | 'blank' | 'close'` + `ansText`.
- Existing checkers (kit.js): `parseAns` (numbers, a/b, safe expression evaluator `evalExpr` incl. log, √, π, e),
  `chkEq(target, vars)` + `lineT`/`circT` (any equivalent equation of a line/circle/conic), `chkPt` (points),
  `chkSet` (sets, order-free), `chkInt` (intervals). Lab-local ones: `chkDNE`/`chkYes` (lab07), `chkBin`,
  `chkExpr` (lab01), `chkMin` (mixed numbers like `25 5/11`), `chkDay`, `chkTime`, `chkNames`, `chkYN` (lab02),
  `chkWord`, `chkStr`, `chkSyl` (lab03).
- The last step is `Answer: <b>…</b>`; flag book errors inside steps ("the book key prints …").
- Generators: `GENn[topic]()` returns `{q, tpl, p}`; must never produce NaN/undefined/∞ or ambiguous questions.

### Build & test
```bash
cd CBSE-11/Applied-Maths/Labs/src
python3 rebuild_all.py            # every chapter lab → ../chapter-labs/, then ../Applied_Maths_Lab_Complete.html
python3 rebuild_all.py lab02      # one lab (+ combined file)
python3 rebuild_all.py --test     # build + run all Playwright tests (prints only problems)
# low level: python3 build.py labNN.js "Title" "Subtitle" "[['tab','Label'],…]" ../chapter-labs/Out.html
```
Each `tests/testNN.py` (Playwright, headless Chromium) must pass with:
- `mismatches {}` — expected answers (computed independently in Python, written into the test) equal the lab's `ans`;
- `check fails []` — typing the right answer (typed form for text answers) shows ✓ for every example;
- `wrong accepted []` — common wrong answers are rejected;
- generators produce only finite/defined answers; quiz and trainers click through;
- no horizontal overflow at 390 px; `ERRORS` only the Google-Fonts `ERR_TUNNEL_CONNECTION_FAILED` (offline sandbox).
Then look at the screenshots (`tests/shots*/`, git-ignored).

### Adding or changing a lab — checklist
1. Read the chapter (book PDF/text + `Study-Guides/src/frag/chNN_detail.html`, which is verified and lists errata).
2. Write `labNN.js` following an existing lab (lab02/lab03 are the newest patterns); add it to `labs.json`.
3. Verify every expected answer in Python; write `tests/testNN.py` (copy test03.py) with `exp`, `typed`, `wrong`.
4. `python3 rebuild_all.py labNN --test`, view screenshots desktop + mobile, fix, repeat.
5. Rebuild the combined file (`rebuild_all.py` does it) and run `tests/testAll.py`.
6. Commit: `git add -A && git commit -m "lab: …"`.

### How the owner likes the work delivered
- Plan first, then **one lab at a time**; wait for "continue" before the next.
- "Great value with less effort first"; maximum examples and try-outs; reveal each step one by one; students
  should understand concepts "to the root", gain confidence and find it interesting.
- Delivery message: what's inside (by tab), what was verified, and the book mistakes found.

## 7b. Accountancy labs (CBSE-11/Accountancy/Labs)

Same kit, same workflow, same rules as §7. Design spec: `Accountancy/Labs/src/SPEC.md` (approved 2026-10-22): 11 labs in
build order, the accounting layer, quality bar. What differs from the Maths labs:
- `build.py`/`build_all.py` read `kit.css`/`kit.js` from `../../Applied-Maths/Labs/src` (never copy the kit) and add
  `acc.css` + `acckit.js`: journal `jt()`, two-sided account `tacc()` (auto c/d–b/d with `bal:true`, `cols` for a balance
  sheet, sub-lines `[label, amt, date, 1]` are not totalled), equation engine (`EQCOLS`, `eqRun`, `eqTable`, `eqScale`),
  account dictionary `ACC` (modern type A/L/C/D/R/E — D = drawings, debit-type; traditional personal/real/nominal + sub-type,
  synonyms), checkers `chkDrCr(dr[], cr[])` (accepts "Cash Dr, Capital Cr", "Dr Cash / Cr Capital", "Cash A/c Dr. To
  Capital A/c", amounts ignored), `chkClass(m, t)`, `chkWords`, `chkMoney`, and `mkDrill(box, items, opts)` (score + streak).
- Build/test: `cd CBSE-11/Accountancy/Labs/src && python3 rebuild_all.py [--test] [accNNNN]`; on this Windows machine use
  `py -3.10` with `PYTHONUTF8=1` (the default Anaconda python has no Playwright).
- Hub units: 1 (12) · 2 (44) · 3 (24) · Part C (20). All 11 labs are built (2026-10-22). `build_all.py` still supports a
  `PLANNED` list (greyed "coming next" cards) for any future lab; it is empty now.

| id | file | Chapters | examples | status |
|---|---|---|---|---|
| acc0506 | Accounting_Equation_DrCr_Lab.html | Ch 5–6 | 53 | built 2026-10-22 |
| acc0812 | Journal_GST_Lab.html | Ch 7, 8, 12 | 148 | built 2026-10-22 |
| acc0914 | Ledger_Trial_Balance_Lab.html | Ch 9, 14 | 81 | built 2026-10-22 |
| acc1011 | Cash_Book_Subsidiary_Books_Lab.html | Ch 10–11 | 66 | built 2026-10-22 |
| acc13 | Bank_Reconciliation_Lab.html | Ch 13 | 24 | built 2026-10-22 |
| acc1516 | Depreciation_Provisions_Reserves_Lab.html | Ch 15–16 | 51 | built 2026-10-22 |
| acc17 | Rectification_Lab.html | Ch 17 | 48 | built 2026-10-22 |
| acc1819 | Final_Accounts_Lab.html | Ch 18–19 | 61 | built 2026-10-22 |
| acc20 | Incomplete_Records_Lab.html | Ch 20 | 36 | built 2026-10-22 |
| acc0104 | Foundations_Lab.html | Ch 1–4 | 44 | built 2026-10-22 |
| accproj | Project_Companion_Lab.html | Part C | 20 | built 2026-10-22 |

Lab 2 added to `acckit.js`: `parseEntry`/`matchEntry`/`chkEntry` (typed journal entries, one account per line separated by
`;` or ` / `, amounts required, `|` alternatives in expected names), the `jgrid` entry-grid widget, `gstCalc()` and
`setoff()` (textbook ITC order; returns steps, cash payable, carry-forward and the entries), GST/expense account names,
and `mkDrill` items may carry their own options as a 4th element. Known slip found: Ch 7 fragment A–R 2 has a false Reason
(credit voucher: Cash is debited) — corrected in the lab quiz; the PDF fragment still prints it.
Lab 3 added: `class Ledger` (open/post/postLine/bal/tb/render; `Ledger.lines` = how one journal line looks in its own
account, `Ledger.title`), `tbTable(rows, title, {capital})`, `tacc` options `cd`/`bd` (dates for c/d and b/d).
Lab 4 added `cashBook()`; lab 5 `.badge.wrap`; lab 6 `.grid4`/`.chk` CSS; lab 8 added the **final-accounts engine** `fin(TB, ADJ)`
(TB rows `[name, amt, cls]` with cls os/pur/sret/pret/sales/dexp/iexp/inc/fa/ca/debtors/cap/drw/bd/pdd/loan/cstock/liab/inv;
adjustments cstock/out/pre/acc/adv/dep/intloan/fbd/pdd/pdisc/fire/own/samples/intcap/intdrw/mgr) plus `tform()` (3-column
T-format with Add/Less inner column) and `renderFin(F, who)` → `{T, P, B, W}`; these live in `acckit.js` (uses `r2`, not `R2`,
because every lab declares its own `const R2`) and are shared by lab 8 and the Project Companion. Lab 11 (`accproj.js`) has a
transaction-template engine (`entries(TX)` → journal, `cycle(P)` → Ledger → TB → `fin` → charts); the model project
(Thendral Sweets) regenerates exactly the figures printed in `src/frag/prac_detail.html` (TB 7,33,500 · GP 1,94,000 ·
NP 1,45,500 · BS 4,87,900), and the student's own project is saved in `localStorage` (`accproj:proj`).
Each lab's "Book slips" line in its format sheet records errata found while recomputing the fragment: only the Ch 7 A–R
slip above; every other illustration figure in Chapters 1–20 and Part C matched.

## 8. (CA Foundation — moved out, 2026-11-27)

The four CA Foundation cheat sheets (and their HTML sources) moved to the CA Foundation app, `SMACAcademy/ca-ladder`.
Do not add CA or CMA material to this hub. `tools/html2pdf.py` (print any self-contained HTML page to an A4 PDF) stays.

## 9. Git

- One logical change per commit; message prefix `lab:`, `am-pdf:`, `acc-pdf:`, `bst-pdf:`, `eco-pdf:`, `site:`, `au:`, `am:`, `acc:`, `bst:`, `eco:`, `docs:`.
- Commit the built outputs (PDFs, HTML labs) together with their sources so the folder is always usable.
- **Public repository: source material is never committed.** Books, question papers, class notes, ICAI/NCERT/publisher
  PDFs and anything else supplied for writing content go in `_inputs/` (git-ignored); the older `**/reference/` and
  `**/class-notes/` folders are git-ignored too. Before every commit, `git status` must show none of them.
- Commits use the GitHub no-reply address (set in this clone's `git config user.email`), never a personal email.
- `.gitignore` also excludes previews, test screenshots, intermediate `*.pdf.html` and `*.local.json` (Hub logins).

## 10. Publishing — GitHub Pages (2026-11-27)

- Every push to `main` runs `.github/workflows/pages.yml`: `python tools/publish_site.py --out <tmp>` builds the site and
  `actions/deploy-pages` publishes it at https://smacacademy.github.io/commerce-hub/. A failed check fails the run and the live
  site stays as it was — open the Actions tab to see why.
- `tools/publish_site.py` (stdlib only) reads **committed** files (`git archive HEAD`), takes exactly what `site/catalog.json`
  links to plus the Hub shell (`index.html`, `sw.js`, `site/`), follows every href/src/url() and file name in scripts to pull in
  what those pages need, and leaves out `PRIVATE` paths (CLAUDE.md, tools/, tests/, docs/, reference/, class-notes/, login page…).
  It marks `index.html` `<meta name="hub-public">` (no sign-in call, no Sign out), adds link-preview tags (`site/icons/og.png`,
  1200×630), the About line (`catalog.public.about`, licence linked to creativecommons.org), `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll`; then
  checks: no private path or `PRIVATE_WORDS`, every local link resolves with exact case (GitHub's servers are case-sensitive;
  Windows is not). Preview locally: `py -3.10 tools/publish_site.py --out ../commerce-hub-site`, serve that folder.
- New content shows on the website only when the home page links to it: add it to `site/library.json`, run
  `py -3.10 tools/build_site.py`, commit, push.
- Licence: content CC BY-NC-SA 4.0 (`LICENSE.md`); PDF.js Apache 2.0.

## 11. Study Hub — the website (2026-11-10)

One address for everything, for the student to use on a phone or computer instead of PDFs sent on WhatsApp.
Full how-to: `site/README.md`. Published on GitHub Pages (§10); `serve_site.py` is the local copy with a login.
- `py -3.10 tools/serve_site.py` serves the **whole repo** at http://127.0.0.1:8800/ behind a simple name + password login
  (`--add-user NAME`, `--list-users`, `--remove-user NAME`, `--lan` for a phone on the same Wi-Fi, `--no-login`).
  Hashes live in `site/users.local.json` (git-ignored). The server blocks dotfiles, `tools/`, the users file and directory
  listings; `/api/me` returns the signed-in name. It listens on both loopback addresses (127.0.0.1 and ::1), so localhost works;
  `--lan` = one dual-stack socket on '::' (127.0.0.1, localhost and the LAN address). The port is claimed exclusively and the
  connection queue is 128: on Windows Python's default lets a second server share the port and split the requests (that
  broke the Hub on 2026-11-11 when a test server shared 8800), and a queue of 5 drops connections. Run tests on another
  port: `serve_site.py --port 8801` + `test_site.py NAME PW --base http://127.0.0.1:8801`. Never use 8800 for tests: the owner's Hub
  runs there, started at sign-in by the "Study Hub" shortcut in the Startup folder → `tools/start_hub_hidden.vbs` (`--lan`, hidden). (Python's own urllib client can
  stall on bursts of large files on Windows; curl and browsers do not.)
- `site/library.json` is the only hand-edited list (sections → `labs`, `guides`, `chapters` {pdfs, frags, labsJson, labsDir,
  skip, alsoRead}, `more`). `py -3.10 tools/build_site.py` checks every path and writes `site/catalog.json` and
  **`site/read/<section>/`**: one web page per fragment (`chNN-detail|cheat|quick.html`, `prac-*`, `errata-detail`) plus a
  contents `index.html`. It adds ids to `h3.sh`/`h4.ssh` (Notes) or card `h3` (Cheat/One-glance) for the Topics menu,
  wraps tables in `.tw` for sideways scrolling, and links the subject's own `src/style.css` + `site/read.css`
  (which re-bases the A4 pt sizes to screen em, single column under 720 px). Generated files are committed.
- **✍️ Book answers (2026-12-05)**: a 4th reading page per chapter (`KINDS` in `build_site.py`, tab + hub pill "Book answers",
  "Answers" on phones), from `src/frag/chNN_answers.html` (web only, no PDF). It answers every textbook exercise **in the book's
  order and numbering** — Applied Maths: Check your progress n.m, Practice exercise, Case studies, Assertion–Reason; NCERT:
  the end-of-chapter exercises — with a Jump-to bar, a question-number index per section, `#<section>-qN` anchors and a
  "Hide answers (test yourself)" switch (`hub:hideans`). Spec: `site/BOOK-ANSWERS.md`; check with
  `python tools/check_answers.py <frags>` (must print OK). Done for all Class 11 Maths (16), BST (11), Eco (13) chapters
  (1,042 questions); Accountancy waits for the NCERT books (keac1/keac2). Fragment ids given on `h3.sh` are kept for the Topics menu.
- Home page (`index.html`, `site/app.js`, `site/app.css` with the kit tokens): subject chips, search over chapters,
  577 topics and labs, "Continue where you left off", "Save for offline" per subject. PDFs open in `site/view.html`
  (vendored PDF.js 3.11.174, remembers the page). `sw.js` = network-first for pages/app files, cache-first for PDFs.
  `localStorage` keys `hub:*` (recent, seen, page:, read:, theme, filter, zoom, offline:).
- Featured: top-level `featured` in `library.json` → a large card at the top of the home page (the Accounting Universe today).
- **Links between labs and reading pages (2026-12-05)**: every reading page's tab row starts with the chapter's labs (🧪 Foundation lab /
  Lab, same order as the home page). Every lab ends with `<script src="…/site/labnav.js">` (added by both labs' `build.py`/`build_all.py`;
  by hand in `other-labs/`), which puts a bar on top: **☰ Labs & chapters**, **← <Subject> · Class N** (`index.html#c11-maths|acc`),
  **🧪 All labs** (the combined hub), **‹ previous / next ›** lab of the subject (study order = first chapter each lab covers;
  chapter ranges as runs, "Ch 7–8, 12"), then ONE chapter's Notes, Cheat sheet, One-glance, Book answers, the chapter's other labs and
  Practise apps (a lab covering several chapters shows a chapter menu in that row); plus a side panel (every lab, this one marked; every chapter → Notes), docked on the left at ≥ 1780 px, a drawer
  below that (Esc / backdrop closes it) (2026-12-06). Reading pages' ← and the PDF reader's ← open the subject too (`viewer.js` finds
  the PDF's section in the catalog). `site/labnav.js` is GENERATED by `build_site.py` from
  `site/labnav.tpl.js` + the catalog, so new reading pages show up on the labs without rebuilding them. It adds nothing inside the
  combined labs' viewer iframe (`build_all.py` strips it from embedded standalone labs) and is a `<div role=navigation>`, not `<nav>`.
  Which class and chapter (2026-12-06): every lab link from a chapter (home-page pills, reading-page tabs, the bar's own chapter
  links) carries `?sec=<section id>&ch=<chapter number, or title>`; prev/next/side-panel/hub links carry `?sec=`. Without them the bar
  uses the reading page it came from (referrer), then the last choice (`localStorage hub:labch:<path>`), then the first chapter.
  `labnav.js` data: `labs[path]` = a LIST, one entry per section listing the lab, so a foundation lab opened from Class 12 shows
  Class 12 and its Class 12 chapter. The service worker ignores the query for pages, so offline copies still match. Foundation labs with a `pill` in `labs.json` show that name ("🧪 Algebra basics") instead of
  "Foundation lab" on the home page, reading pages and lab bars, so a chapter with two foundation labs shows two distinct pills.
- Apps: `chapters.apps` in `library.json` (path, routes per chapter, what, offline folders) → a **🌐 Practise** pill per chapter on the
  home page, a Practise button on that chapter's reading pages, and the app's files in "Save for offline". The Accounting Universe
  is wired this way (Ch 1–20; Ch 1–4 and 20 open Exam Practice); it links back with "← Study Hub" (`../../index.html`).
- **Community links (2026-12-09)**: `site/community.js` (one file, loaded by `index.html`, `site/reader.js`, `site/labnav.tpl.js`,
  `site/flash/flash.js`, `site/view.html`) adds ⭐ Star on GitHub (count shown from 5 stars, cached 6 h in `hub:ghstars`), 📤 Share
  (share sheet, else WhatsApp link; always the public URL), ✏️ Report a mistake (issue form `.github/ISSUE_TEMPLATE/mistake.yml`,
  page and title filled in) and 💬 Ask (Discussions, category `q-a`): home = star beside Theme + footer line + one card after 4 visits
  (`hub:visits`, `hub:starask`: "Later" = 30 days, star / "I already did" = never again); reading pages = a panel at the end; labs,
  flashcards, PDF reader = a small ⭐ in the top bar. Link-preview picture `site/icons/og.png` is drawn by `tools/make_og.py`
  (edit its lines when subjects change; upload the same file as the GitHub social preview). `CONTRIBUTING.md` = how reports are handled.
- Test: with the server running, `py -3.10 tools/test_site.py NAME PASSWORD` (login guard, all catalog links 200,
  every reading page at 390 px, Topics drawer, resume, PDF reader, offline, sign-out). Must end "all checks passed".

## 12. Accounting Universe (2026-11-11)

A virtual business (ABC Traders) on one accounting engine; every screen reads the same books. Brief:
`Accounting-Universe/docs/master-prompt.md`; decisions and milestones: `Accounting-Universe/docs/SPEC.md`; how-to: its `README.md`.
Built one milestone at a time (wait for "continue"); Milestones 0–6g done 2026-11-11 (M6 = Rectification, M6b = Depreciation, M6c = Provisions & Reserves, M6d = Subsidiary Books, M6e = GST, M6f = BRS, M6g = Adjustments; next: the other Part 3 chapters, one at a time).
- **Engine** (`engine/*.js`, no DOM): each file attaches to the global `AU` and to `module.exports`, so the same files run in the
  browser (classic `<script>`, works from `file://`) and in `node --test`. Money is **integer paise** (`AU.money.rs`, `format`,
  `mulDiv`). A business = list of transactions + cursor (`AU.Business`): `add/preview/undo/redo/goTo/edit/remove/fork/toJSON`;
  `books(k)` replays the first k (cached) → journal, ledger (postings carry `jeId`/`txnId`, "To/By" particulars, one-to-many split),
  `tb`, `equation` (books view), `equationStock` (stock view when goods on hand are known at cost), `stock`, `statements`
  (lines carry `src` accounts; `ready:false` + reason until closing stock is known), `kpis` (incl. `fixedAssets` + `fixed` list at book value; cash + bank + stock + debtors + fixed assets = total assets). `AU.trace.txn(biz, id)` = forward
  trace (effects, golden rule, postings, TB rows, equation before/after, statement lines); `AU.trace.drill(books, src)` = backward.
- Actions (`engine/actions.js`): capital, drawCash, drawGoods, buyGoods, sellGoods (optional cost), purchaseReturn, salesReturn,
  buyAsset, payExpense, receiveIncome, receiveFromDebtor/payCreditor (with discount), takeLoan, repayLoan, payInterest, deposit,
  withdraw, closingStock (a valuation event, not a journal entry). Parties become personal accounts `p:<slug>` on first use.
- Accounting rules decided: periodic goods method (Purchases/Sales), closing stock by count or cost records, never a misleading
  gross loss; cash and bank cannot go below zero (overdraft only if the business allows it); dates must not go backwards.
- App (`app/`, classic scripts, global `UI`, no build step): `core.js` = state (saved as `au:biz:class11`), hash router
  (`UI.route(id, {title, icon, render})`; menu shows later milestones greyed), shared renderers (`UI.journal`, `UI.tacc`,
  `UI.tbTable`, `UI.eqBars`, `UI.statement`), inspector drawer (`UI.inspect({type: account|list|statement|drill})`; any element
  with `data-acc`, `data-src` or `data-txn` drills down by itself). `flow.js` = `new UI.Flow(el).load(AU.trace.txn(...), {autoplay})`,
  the 10-step player (3 steps for a stock count), reusable by later labs; speed `au:speed`, motion `au:motion` (auto/full/reduced;
  reduced shows final states). Screens: `dashboard.js`, `playground.js` (`?replay=`, `?do=&amount=`), `equation.js` (own practice business `au:eq:biz`, or ABC
  Traders; stories `au:eq:story` = the notes' 8 steps or endless `AU.gen.story({theme, level, seed})`, stepped, played through or restarted), `drcr.js` (20 questions from
  `packs/class11.js` `DRCR`, answers from the engine via `drcrRun`, stars in `au:drcr`; plus an endless quiz on a running business `au:drcr:biz`; answered by
  traditional rules — personal/real/nominal — or modern rules — type + increase/decrease → side, `st.rules`; a party is an asset or liability by its balance,
  a return account may be read either way; the switch also sits in step 2, an answered question flips between the two, and the
  answer shows both methods side by side). `core.js` `watchUpdates()` shows "updated — Reload" when the server's files change under an open tab, `jquiz.js`
  (Journal & Ledger tab "Write the entry": endless journal-entry quiz, `au:jq`, `au:jq:biz`, judged by net effect per account), `books.js`.
  `AU.gen.say(txn)` writes any transaction as a textbook sentence. Every question screen offers "Show the answer" from the start (no stars for it).
  Goods accounts are traditional **real** (as in ch06 notes); `tests/expected_m2.py` holds the independent story and Dr/Cr answers.
  `journal.js` (L.F./J.F., two-way trace, `UI.ledgerT` full T-account with opening b/d from any point) and `tblab.js` (live TB +
  10 error cases `TB_CASES` built by `engine/errors.js` `AU.errors.apply`, stars in `au:tblab`); figures in `tests/expected_m3.py`.
  `studio.js` (5 steps, NCERT T-format, drill stack line → account → entry with breadcrumb, forward trace, `STUDIO_DEMO`) and
  `ceo.js` (cards with why-lines, 7 SVG charts, every mark `data-act` acc:/line:/list:/txn:/go:); figures in `tests/expected_m4.py`.
  M5: `packs/generator.js` (`AU.gen.make({topic, level E|M|H, seed, theme})`, `extend`, `suggest` for pre-filled forms, `tbCase`);
  `demos.js` library; demo copy in `core.js` (`UI.loadDemoSet`, `demoNext`, `demoPeek`, `backToOwn`, `demoRestart` — undo/redo are demo-aware: an undone demo transaction returns to the queue; header ↶ ↷ and `UI.toast` work on every screen; keys `au:biz:demo`, `au:mode`,
  `au:demo`); flow `Explorer view` (`au:flowview`) + preview banner; Playground live preview on a `fork()`; tblab endless cases with
  hint ladder. `tests/expected_m5.py` recomputes 162 generated demos in Python from the transactions alone (via `tests/dump_demos.js`).
  M6: `engine/rectify.js` (`AU.rectify`: `solution(base, err, stage)` = should − done, `check` by net effect, `describe`, `apply`),
  Suspense account `suspense` in the chart, error kind `journalAmt`, `AU.gen.rectCase`/`rectBuild`, `packs` `RECT_CASES`, lab `app/rectlab.js`
  (stars in `au:rect`); `tests/expected_m6.py` recomputes 32 sets (160 errors) via `tests/dump_rect.js`.
  M6b: `engine/depreciation.js` (`AU.dep.solve(spec)` → years {rows, sales, entries, dep}, `ledgers`), `AU.gen.depCase`/`depSpec`,
  `packs` `DEP_CASES` (notes illustrations 4–7), lab `app/deplab.js` (stars in `au:deplab`), actions `chargeDepreciation`/`sellAsset`;
  `tests/expected_m6b.py` recomputes 94 problems via `tests/dump_dep.js`.
  M6c: `engine/provisions.js` (`AU.prov.pdd(spec)` → years {newPdd, charge (negative = written back), pl/bs extracts, entries} + ledgers via
  `AU.dep.ledgers(years, names, opening)`; `secret(items)`; `reserves(spec)`; `solveCase(c)` for pack problems in rupees), `AU.gen.provCase(topic
  pdd|secret|reserve, level, seed)`, `packs` `PR_CASES`/`PR_KINDS`/`PR_CLASSIFY`, lab `app/provlab.js` (route `#/provisions`, state `au:provlab`),
  accounts `badDebts`/`badDebtsRecovered` (noCash), actions `writeOffBadDebt`/`recoverBadDebt`; `tests/expected_m6c.py` recomputes 276 problems via `tests/dump_prov.js`.
  M6d: `engine/daybooks.js` (`AU.sub.make({opening, rows})` → cash book {dr, cr, tot, close, single}, day books P/S/PR/SR, jp, posting; `fromBusiness(biz)`
  routes a running business; `bookOf(txn)`; `petty`; `solveCase` for pack problems or `{kind: 'biz', spec}` generated months), `packs` `SB_CASES`/`SB_WHICH`,
  lab `app/sblab.js` (route `#/daybooks`, state `au:sblab`); `tests/expected_m6d.py` recomputes 95 problems via `tests/dump_books.js`.
  M6e: `engine/gst.js` (`AU.gst.invoice`, `setoff(input, output)` textbook order, `month(spec)` → entries, set-off/payment entries, input/output/pay/carry,
  `chain(stages, rate)`, `solveCase`), `AU.gen.gstCase(level, seed)`, `packs` `GST_CASES`/`GST_PLACES` (S/L/U = State, UT with or without legislature)/`GST_ITC`,
  lab `app/gstlab.js` (route `#/gst`, state `au:gstlab`); `tests/expected_m6e.py` recomputes 125 problems via `tests/dump_gst.js`.
  M6f: `engine/brs.js` (`AU.brs`: `KINDS` (d = effect on PB − CB, amend, group), `statement({from, bal, items})` → Plus/Minus + Add/Less, `amended`,
  `solve` (amend first), `match` (extracts ticked by ref + amount, `prior` = last month's items), `fromBusiness(biz, {seed})`, `solveCase`), `AU.gen.brsItem`/
  `brsCase(level, seed)`/`brsExtract(level, seed, theme)`, `packs` `BRS_CASES` (b1–b9)/`BRS_THEORY`, lab `app/brslab.js` (route `#/brs`, state `au:brslab`);
  `tests/expected_m6f.py` recomputes 280 problems via `tests/dump_brs.js`.
  M6g: `engine/adjust.js` (`AU.adj.solve({tb: [{name, amt, cls}], adj: [{t, …}]})` — cls os/pur/pret/sales/sret/dexp/iexp/inc/bd/fa/inv/ca/debtors/cap/drw/pdd/loan/liab/cstock,
  t cstock/out/pre/acc/adv/dep/intloan/fbd/pdd/pdisc/fire/own/samples/intcap/intdrw/mgr → trading/pl/bs lines {p, amt, inner, a} (a = adjustment index, for
  highlighting), gp/np/bsTotal, `entries`, `effects` (places of each adjustment), `wn`; `fromBooks(books)`; `solveCase`), `AU.gen.adjCase(level, seed)`,
  `packs` `ADJ_CASES` (f1–f4)/`ADJ_THEORY`, lab `app/adjlab.js` (route `#/adjust`, state `au:adjlab`); `tests/expected_m6g.py` recomputes 184 problems via `tests/dump_adj.js`.
  Exam Practice (2026-11-12): `packs/exam.js` (`AU.exam.MISTAKES` id → {t, fix, ch, go}; `NUM` 20 numerical generators returning {q, p, ans (rupees), wrong [[value, mistakeId]], steps};
  `num(key, seed)` (whole rupees, no ambiguous slips); `diagnose(item, typed)`), `packs/traps.js` (`TRAPS`: 72 original questions, opts [[text, why-wrong]], m = mistake id),
  `packs/labquiz.js` (`LABQ`, GENERATED by `node Accounting-Universe/packs/import_lab_quiz.js` from the Accountancy labs' `QZ.bank` — rerun when a lab quiz changes),
  screen `app/exam.js` (route `#/exam`, `?ch=N` filters; state `au:exam`: stats, review box `box` — a miss returns until right 3 times —, mistake `tally`, practice papers
  20 objective + 5 numerical weighted 12/44/24 by unit); Hub Practise pills for Ch 1–4 and 20 point to it; `tests/expected_exam.py` recomputes 2,000 numerical questions via `tests/dump_exam.js`.
- Part of the Study Hub (§11): card + per-chapter Practise links; when a screen for a new chapter is added, add its route to
  `site/library.json` `acc.chapters.apps[0].routes` and rerun `py -3.10 tools/build_site.py`.
- Content packs in `packs/` (`class11.js` now: ABC_DEMO with assumptions, FIRST_FLOW, CEO notes, links to `site/read/acc/` notes).
- Tests: `node --test "Accounting-Universe/tests/*.test.js"` (engine), `py -3.10 Accounting-Universe/tests/expected.py`
  (independent figures), `py -3.10 Accounting-Universe/tests/test_app.py` (browser, file://, 390 px). All must pass. Commit prefix `au:`.

## 13. Accountancy Learning App (formerly Accountancy Master) — practice and exams, Class 11 and 12 (moved in 2026-11-28)

Shown to students as **Accountancy Learning App** (renamed 2026-11-28; folder and package name unchanged). The practice-first app from `accountancy-master/accountancy-master.github.io` (now archived) lives in `Accountancy-Master/`
with its own README, AGENTS.md and docs. It is the hub's practice layer for Accountancy: level ladders, fresh
generated questions with named-mistake feedback, rule cards with spaced review, 17 simulator labs, case studies,
written answers marked point by point, a viva bank, timed CBSE-pattern mock papers, worksheets, glossary, mind maps,
learner profiles in IndexedDB. Both classes: 15 Class 11 topics, 13 Class 12 topics. Overlaps with the hub's own labs
and the Accounting Universe were kept on purpose (two ways to learn).
- **Build.** Next.js static export under a base path: `cd Accountancy-Master && npm ci &&
  AM_EXPORT=1 AM_BASE_PATH=/commerce-hub/accountancy npm run build` → `out/` (git-ignored; on Windows Git Bash set
  `MSYS_NO_PATHCONV=1`). Windows builds name Next's prefetch files differently (harmless 404s locally); the real build runs
  on Linux in `.github/workflows/pages.yml`, which caches `out/` by the hash of the app's sources and skips the build when
  nothing changed, then runs `tools/publish_site.py --app accountancy=Accountancy-Master/out`.
- **Base path.** `src/lib/basePath.ts` (`BASE_PATH`, `withBase`) for URLs written by hand (history.replaceState, the
  service worker registration, manifest); `public/sw.js` derives its base from its own address, its scope is the app's
  folder (the hub's root `sw.js` does not control it). Next adds the base to `<Link>`, router and assets itself.
- **Look.** Tokens in `src/app/globals.css` (and `src/components/landing/landing.css`) carry the hub palette
  (site/app.css: ink blue #2747A6, grey page, gold accents); fonts IBM Plex Sans / Bricolage Grotesque / Plex Mono via
  next/font; the light/dark choice is shared with the hub (`hub:theme`, JSON). Sidebar and phone header link back to the hub.
- **In the hub.** `site/library.json` `"built": {"accountancy/": "Accountancy-Master"}` lets catalog links point into
  the built folder: a big card on Accountancy, a 🎯 "Practise & test" pill on each Class 11 chapter (`apps` routes →
  `topics/<id>`), and the `acc12` section (one row per Class 12 topic). `tools/serve_site.py` serves `out/` at
  `/accountancy/` and `/commerce-hub/accountancy/` for the local Hub.
- **Licence.** Code MIT (`Accountancy-Master/LICENSE`); learning content CC BY-NC-SA 4.0 like the rest of the hub.
- **Checks (kept light).** Its own suites still exist (`npm run check`, `npm run test:e2e`) but are not run on every
  change; run `npm test` after editing its content or engine, and look at a few pages at 1280 and 390 px.

