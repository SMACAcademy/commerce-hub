# Applied Mathematics XII — study-pack fragment spec

Same pack, same look and same rules as Class XI: **read `CBSE-11/Applied-Maths/Study-Guides/src/SPEC.md` first** (component
vocabulary, skeleton, quality bar) and copy the style of the finished Class XI fragments in `CBSE-11/Applied-Maths/Study-Guides/src/frag/`
(e.g. `ch02_detail.html`, `ch13_detail.html`, `ch13_cheat.html`, `ch13_quick.html`, `ch13_answers.html`). Only what differs is listed here.
Goal set by the parent: *"just by studying these, the student should score 100/100"* (theory 80 + internal assessment 20).

## Sources (never committed: the repository is public)
- Book: CBSE **Applied Mathematics Class XII Student Support Material, 1st ed. (July 2021)**, 382 PDF pages, local only at
  `E:\Learn3AI\Claude\Varun\Study-Materials\CBSE-12\Applied_Maths\Book _Applied_Mathematics_ClassXII.pdf`.
  Text: `_inputs/am12/book.txt` (pages marked `=== PAGE N ===`, N = PDF page). No newer Class XII edition exists (checked 2026-12-05).
  Printed page numbers are per unit ("2.14" = Unit 2, page 14). Equations are often garbled in the text: render the page and look,
  e.g. `python -c "import fitz;d=fitz.open(BOOK);d[N-1].get_pixmap(dpi=110).save('scratch/pN.png')"` (Anaconda python) and Read the PNG.
- Syllabus (decides what is examined): CBSE Applied Mathematics 241, Class XII, **2026-27** — `_inputs/cbse-syllabus/am.txt` (pages 10–19).

## Scope rule
Cover **every concept in the book unit** (the owner asked for everything), but the 2026-27 syllabus decides what is examined:
- Syllabus topics: full treatment (definitions, methods, worked examples of every question type, traps, tips).
- Book topics that are NOT in the 2026-27 syllabus: put them in a final section `<h3 class="sh">Beyond the 2026-27 syllabus</h3>`
  of the detail fragment, shorter (idea + method + 1–2 examples), each heading carrying `<span class="pill">Not in 2026-27 exam</span>`.
  Leave them out of the cheat sheet and the one-glance block, except one line "Book extras (not examined): …".
- Book answers (`chNN_answers.html`) still answer **every** book exercise question, extras included (mark those sections with the pill).

## Chapters (book unit → our chapter number → theme)
| Ch | Title | Book unit, PDF pages | Syllabus unit (marks) | theme |
|---|---|---|---|---|
| 1 | Numbers, Quantification and Numerical Applications | Unit 1, pp 11–46 | I (11) | t1 |
| 2 | Matrices and Determinants | Unit 2, pp 47–102 | II Algebra (10) | t2 |
| 3 | Differentiation and its Applications | Unit 3a, pp 103–142 | III Calculus (15) | t3 |
| 4 | Integration and its Applications | Unit 3b, pp 143–184 | III Calculus (15) | t3 |
| 5 | Differential Equations and Modeling | Unit 3c, pp 185–207 | III Calculus (15) | t3 |
| 6 | Probability Distributions | Unit 4, pp 208–241 | IV (10) | t4 |
| 7 | Inferential Statistics | Unit 5, pp 242–259 | V (5) | t5 |
| 8 | Time-based Data (book: Index Numbers and Time Based Data) | Unit 6, pp 260–290 | VI (6) | t8 |
| 9 | Financial Mathematics | Unit 7, pp 291–318 | VII (15) | t6 |
| 10 | Linear Programming | Unit 8, pp 319–342 | VIII (8) | t7 |
| prac | Practical (spreadsheet) and project work | Unit 9, pp 343–382 | internal assessment (20) | t1 |

Chapter header: `<div class="cnum">Chapter 3 · Unit III Calculus</div>` and `<div class="cmeta">Unit III · 15 marks</div>`
(calculus chapters share the unit's 15 marks; say so). `t8` (fuchsia) exists for Class XII Unit VI only.

## Known out-of-syllabus book topics (2026-27) — check each unit yourself too
Unit 1: simple arithmetic functions, partnership, scheduling (FCFS/SJF). Unit 2: area of a triangle by determinants, properties of
determinants beyond |AB| = |A||B|, row-reduction method, Leontief input–output model. Unit 3a: logarithmic differentiation, tangents
and normals (rate of change, MC/MR, increasing/decreasing, maxima/minima ARE in). Unit 3b: properties of definite integrals (only area
under simple curves up to degree 2 + CS/PS + total cost/revenue from marginal are in; no trigonometric integrands).
Unit 3c: modelling (growth/decay, Newton's cooling, carbon dating, drug assimilation) — the syllabus wants variable separable only.
Unit 4: Z-test. Unit 5: two-group t-test. Unit 6: all of Index Numbers. Unit 7: nominal vs effective rate (Class XI topic),
stocks, shares and debentures. Unit 8: iso-profit/iso-cost method is a book alternative (corner-point method is the syllabus method).

## Build and check
`cd CBSE-12/Applied-Maths/Study-Guides/src && python build_pdfs.py chapter 1 --png` (Anaconda python), then look at
`_preview/am12_ch01_*/p-*.png`. Book answers: `python tools/check_answers.py <frags>` from the repo root, spec `site/BOOK-ANSWERS.md`.
Reading pages: `PYTHONUTF8=1 py -3.10 tools/build_site.py` (section `maths12` in `site/library.json`).
Master errata list: `frag/errata.html` (printed as the guide appendix; one line per slip, chapter order).
