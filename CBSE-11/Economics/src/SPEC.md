# Economics XI (CBSE 030, 2026-27) — study-pack fragment spec

Three colourful A4 PDFs for a CBSE Class XI **Economics** student, in the same format as the Business Studies and
Accountancy packs: a Complete Study Guide (detail), Chapter Cheat Sheets (cheat) and One-Glance Revision (quick).
Goal: *"just by studying the detailed PDF, the student should score 100/100"* (theory 80 + project 20).

## Sources (local only, never committed)
- **Statistics for Economics** (NCERT, Class XI, reprint 2026-27): `_inputs/ncert-kest1/kest1dd/kest10N.raw.txt` (N = 1…8).
- **Introductory Microeconomics** (NCERT, printed as a Class XII book; CBSE examines it in Class XI):
  `_inputs/ncert-leec2/leec20N.raw.txt` (N = 1…5), glossary `leec2gl.raw.txt`.
- CBSE curriculum 2026-27: `_inputs/cbse-syllabus/eco.txt` (Class XI = lines 41–155; project guidelines from line 377).
- **Copyright:** NCERT text is copyrighted. Write original explanations, original examples and original data in your own
  words. Short standard definitions may stay close to the textbook (that is what CBSE marks); never copy paragraphs,
  boxes, tables of data, exercises or activities. Use new Indian figures, names and places.

## Syllabus → chapters → theme (theory 80 = Part A 40 + Part B 40; project 20)
Hub chapter numbers run 1–13 across both books; the book chapter is named in each chapter's sub-line.

| Hub ch | Book | Title | CBSE unit | Marks | theme |
|---|---|---|---|---|---|
| 1 | Stats Ch 1 | Introduction | Unit 1 Introduction | 15 (Units 1–2) | t1 |
| 2 | Stats Ch 2 | Collection of Data | Unit 2 Collection, Organisation and Presentation of Data | 15 (Units 1–2) | t1 |
| 3 | Stats Ch 3 | Organisation of Data | Unit 2 | 15 (Units 1–2) | t1 |
| 4 | Stats Ch 4 | Presentation of Data | Unit 2 | 15 (Units 1–2) | t1 |
| 5 | Stats Ch 5 | Measures of Central Tendency | Unit 3 Statistical Tools and Interpretation | 25 | t2 |
| 6 | Stats Ch 6 | Correlation | Unit 3 | 25 | t2 |
| 7 | Stats Ch 7 | Index Numbers | Unit 3 | 25 | t2 |
| 8 | Stats Ch 8 | Use of Statistical Tools | supports the project (Part C) | — | t7 |
| 9 | Micro Ch 1 | Introduction | Unit 4 Introduction | 4 | t3 |
| 10 | Micro Ch 2 | Theory of Consumer Behaviour | Unit 5 Consumer's Equilibrium and Demand | 14 | t4 |
| 11 | Micro Ch 3 | Production and Costs | Unit 6 Producer Behaviour and Supply | 14 (Unit 6) | t5 |
| 12 | Micro Ch 4 | The Theory of the Firm under Perfect Competition | Unit 6 (revenue, producer's equilibrium, supply) | 14 (Unit 6) | t5 |
| 13 | Micro Ch 5 | Market Equilibrium | Unit 7 Perfect Competition — Price Determination | 8 | t6 |
| prac | — | Project Work | Part C | 20 | t7 |

Header: `<div class="cnum">Chapter 5 · Unit 3 Statistical Tools and Interpretation</div>`, h2 = the chapter title,
`.sub` starts with the book chapter ("NCERT Statistics Ch 5 · …" or "NCERT Microeconomics Ch 2 · …"), `.cmeta` e.g.
`Unit 3 · 25 marks`, `Units 1–2 · 15 marks`, `Unit 5 · 14 marks`, `Unit 6 · 14 marks`. Ch 8: cnum "Chapter 8 · Project
support", cmeta "Part C · 20 marks".

### Examinable content (CBSE 2026-27) — and what is NOT
Mark textbook material outside the syllabus with `<span class="pill">Not in 2026-27 syllabus — read once</span>`, keep
it short, never drop a syllabus item.
- **Ch 1**: what is economics (consumer, producer, service holder, scarcity and choice; consumption, production,
  distribution); meaning of statistics (plural and singular sense), scope, functions and importance of statistics in
  economics; limitations/distrust if the book has them.
- **Ch 2**: sources — primary and secondary; how data are collected: methods (personal interview, mailed questionnaire,
  telephone interview), drafting a questionnaire, pilot survey; concepts of sampling: population and sample, census vs
  sample survey, random sampling (lottery, random number tables), non-random sampling, sampling and non-sampling errors;
  important secondary sources: **Census of India and the National Sample Survey** (NSSO merged into the National
  Statistical Office, MoSPI, in 2019 — check current names and give a Book note if the reprint is out of date).
- **Ch 3**: raw data; classification (chronological, spatial, qualitative, quantitative); variables — continuous and
  discrete; frequency distribution: class, class limits, class interval, class mark (mid-value), class frequency,
  exclusive and inclusive methods (and conversion), tally marks, equal/unequal class intervals, open-end classes,
  cumulative frequency, loss of information; discrete frequency distribution. *Bivariate frequency distribution: read
  once if present.*
- **Ch 4**: textual, tabular presentation (parts of a table: number, title, captions, stubs, body, unit, source, note;
  kinds of classification) and diagrammatic presentation: geometric (simple, multiple and component/sub-divided bar
  diagrams; pie diagram with angle = value ÷ total × 360°), frequency diagrams (histogram — equal and unequal widths with
  adjusted frequency, frequency polygon, frequency curve, ogives — less than and more than, median from their
  intersection), arithmetic line graphs (time-series graphs). Draw every kind as a correct SVG from real computed values.
- **Ch 5**: arithmetic mean — simple (direct, assumed-mean / short-cut, step-deviation) for individual, discrete and
  continuous series, weighted mean, properties; median — individual, discrete, continuous (formula), from ogives;
  mode — individual, discrete (inspection; grouping method only if the book has it), continuous (formula),
  graphical; relationship and comparison of mean, median and mode; which average to use. Quartiles/percentiles: follow
  the book; if CBSE omits them, read once. Every answer interpreted in economic terms (the syllabus asks for this).
- **Ch 6**: meaning, types (positive, negative, linear, non-linear), degrees; scatter diagram; Karl Pearson's coefficient
  for two variables, ungrouped data (actual-mean, direct, assumed-mean / step-deviation methods); properties of r;
  Spearman's rank correlation for non-repeated and **repeated ranks** (correction factor Σ(m³ − m)/12 for each tie);
  interpretation; correlation ≠ causation.
- **Ch 7**: meaning; types — WPI, CPI (industrial workers, agricultural labourers, rural/urban/combined as the book has),
  Index of Industrial Production; uses; inflation and index numbers (inflation rate from WPI/CPI); **simple aggregative
  method** (and simple average of price relatives if the book has it). Weighted aggregative (Laspeyres/Paasche) and
  weighted relatives: read once unless the syllabus wording covers them. Current base years of WPI, CPI and IIP: verify
  online (revisions are under way in 2025-26) and give a Book note where the reprint differs. Sensex: as in the book.
- **Ch 8**: steps of a statistical project (identify the problem, target group, collect data, organise and present,
  analyse, interpret, conclude, bibliography), a worked mini-project with original data, and suggested topics.
- **Ch 9 (Micro 1)**: meaning of microeconomics and macroeconomics; positive and normative economics; what an economy
  is; central problems — what, how, for whom; production possibility frontier (concave shape, MRT/opportunity cost,
  shifts and movements, points inside/on/outside) and opportunity cost; centrally planned vs market economy.
- **Ch 10 (Micro 2)**: utility, total and marginal utility, law of diminishing marginal utility; consumer's equilibrium
  by MU analysis (one commodity: MU = price; two commodities: MUx/Px = MUy/Py = MU of a rupee); indifference-curve
  analysis — budget set, budget line (equation, slope = −Px/Py, shifts with income and prices), preferences (monotonic),
  indifference curve, map, MRS, properties; equilibrium (MRS = Px/Py, convexity); demand — individual and market,
  determinants, schedule, curve and its slope, normal and inferior goods, substitutes and complements, movement along vs
  shift; price elasticity of demand — factors, **percentage (proportionate) method and total-expenditure method**
  (degrees: perfectly elastic … perfectly inelastic). Geometric (point) method: read once if present.
- **Ch 11 (Micro 3)**: production function, short and long run; TP, AP, MP and their relationships; returns to a factor
  (law of variable proportions, three phases); costs — short-run TC, TFC, TVC, AC, AFC, AVC, MC, their shapes and
  relationships (worked tables). Returns to scale and long-run costs: read once.
- **Ch 12 (Micro 4)**: features of perfect competition; revenue — TR, AR, MR and their relationships (price-taker: AR =
  MR = price); producer's equilibrium — MR = MC with MC rising (and TR–TC approach if the book has it); shut-down point
  and break-even point if in the book; supply — individual and market, determinants, schedule, curve, movement vs shift;
  price elasticity of supply — **percentage-change method** (geometric method: read once).
- **Ch 13 (Micro 5)**: market equilibrium with a fixed number of firms, excess demand and excess supply; effects of
  shifts in demand and supply (and simultaneous shifts) — **short run only**; simple applications: **price ceiling and
  price floor** (rationing, black market, MSP). Free entry and exit (long run), labour market: read once.

## What you produce (for EACH chapter), in `frag/`
1. `chNN_detail.html` — **Complete study guide chapter** (typically 7–12 A4 pages; Ch 5, 6, 10, 11 may need more).
   "How this chapter is examined" tip → numbered sections following the book → definitions, formulas in a clear card
   (no `.fbig`/`.f` classes — they use a missing serif font; write formulas in cards or tables with `<b>` and Unicode
   symbols Σ, x̄, √, ≤, ≥; use `<sup>`/`<sub>`, never Unicode superscript digits) → **fully worked numericals** (step tables
   with every column: x, f, fx, d, fd, cf, rank, D² …), each followed by a one-line economic interpretation → diagrams →
   traps, memo mnemonics, Book notes → practice: 10–14 MCQs, 5–6 Assertion–Reason (standard CBSE key), 3–5 original
   case/data-based questions, numerical practice with answers, short/long answer key-points table, self-test, recap.
2. `chNN_cheat.html` — 1–2 A4 pages, 2-column cards (`<div class="cols">`): every formula, method, difference and diagram
   in compressed form.
3. `chNN_quick.html` — one `<div class="qchap tX"><h3><span class="n">Ch N</span>Title</h3>…</div>`, ≈ ⅓–½ page,
   formulas and must-remember points only.

Fragments are body content only (no `<html>`, `<head>`, `<style>`, `<script>`, no external resources). Model of format
and tone: `../../Business-Studies/src/frag/ch01_*.html`. Model of worked numericals and formula presentation:
`../../Applied-Maths/Study-Guides/src/frag/ch10_detail.html` and `ch11_detail.html` (Applied Maths, same components).

## Numbers and diagrams — the quality bar
- **Every number is computed in Python first** (means, medians, modes, r, ρ, index numbers, elasticities, costs, revenues,
  equilibria) and copied from the script's output; show the full working table. Choose data so answers come out exact or
  to 2 decimals, and say how you rounded.
- **Every diagram is an inline SVG drawn from computed coordinates** (write a small Python helper that maps data to pixel
  coordinates and prints the SVG), with labelled axes, units, a title/caption, and curves labelled at their ends
  (D, S, IC₁, AC, MC …). Economics diagrams must be correct in shape: a concave PPC, convex ICs that never cross, MC cutting
  AVC and AC at their minimum, AR = MR horizontal under perfect competition, ogives crossing at the median. Prefix SVG ids
  with eNN; `font-family="Inter, DejaVu Sans, sans-serif"`.
- Facts that change (NSO/NSSO, index base years, current CPI/WPI inflation if quoted, MSP examples) must be current for
  2026-27, with a "Book note" where the NCERT reprint differs. Verify online.
- Render and LOOK (Anaconda `python` has playwright + PyMuPDF):
  `cd CBSE-11/Economics/src && python render.py detail ../../../_preview/eco_chNN_detail.pdf frag/chNN_detail.html --png ../../../_preview/eco_chNN_detail --dpi 70`
  (`cheat` / `quick` likewise); Read the PNGs; fix overflow, overlapping labels, wrong curve shapes, big gaps. Cheat ≤ 2
  pages; quick ≤ ½ page. Delete your preview PDFs afterwards.
- Do not modify `style.css`, `render.py`, `build_pdfs.py`, this SPEC or other chapters' files. No git commands.
