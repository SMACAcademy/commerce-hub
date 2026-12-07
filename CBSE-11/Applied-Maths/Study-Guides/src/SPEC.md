# Applied Mathematics XI — study-pack fragment spec

You are helping build three colourful A4 PDFs for a CBSE Class XI **Applied Mathematics (241)** student.
The goal set by the parent: *"just by studying the detailed PDF, the kid should score 100/100."*
Source of truth: the CBSE Student Support Material (2nd ed., April 2026), at
`/mnt/user-data/uploads/AppliedMathematics_XI_2026.pdf` (426 pages). Full text has already been extracted
to `/home/claude/am/book.txt` (pages separated by form-feed `\f`; PDF page N = element N-1 after splitting on '\f').
**Printed book page = PDF page − 9.**

Equations in the book are often images or garbled in text extraction. When text looks broken, LOOK at the page:
`pdftoppm -f N -l N -r 80 -png /mnt/user-data/uploads/AppliedMathematics_XI_2026.pdf /home/claude/am/tmp/<you>_pN`
and Read the PNG. Do this for every formula you are unsure about — correctness matters more than speed.

## What you produce (for EACH chapter assigned to you), in `/home/claude/am/frag/`

1. `chNN_detail.html` — **Detailed study guide** section. Comprehensive; no length cap (typically 5–12 A4 pages per chapter).
   Must contain *everything examinable* in the chapter: every definition, concept, formula, rule, method (as numbered steps),
   special cases, notation, results/properties, and the chapter's applications. Then add what helps a student score full marks:
   - 2–5 **worked examples per major sub-topic**, covering each distinct question type the book uses (incl. the book's MCQ,
     Assertion–Reason and case-study styles). Solutions short, step-wise, and **arithmetically verified** (use python to check numbers).
   - Tables that compare/contrast (e.g. AP vs GP, types of sets, SI vs CI), and **inline SVG diagrams** wherever a picture helps
     (Venn diagrams, number line intervals, function graphs, clock angles, straight lines/circle/parabola sketches, truth tables, flow charts).
   - `memo` boxes with mnemonics / easy-to-remember tricks; `trap` boxes with common mistakes; `tip` boxes with exam/presentation tips
     (how marks are given, what to write); a `check` box at the end of each chapter with ~6–10 quick self-test questions + answers.
   - A short "Formula & key-points recap" at the end of the chapter.
   - Do NOT pad with fluff or long prose; dense, clear, student-friendly. Use bullets and tables.
2. `chNN_cheat.html` — **Topic cheat sheet**: 1–2 A4 pages for the chapter in the 2-column card layout (`<div class="cols">` of `.card` / `.memo` / `.trap` boxes).
   All key formulas, definitions, methods, tricks. Colourful (vary t1–t7 on cards for variety), scannable.
3. `chNN_quick.html` — **One-glance pre-exam formula block**: ONLY formulas + must-remember points, ultra compact
   (target ≈ ⅓–½ of an A4 page at 7.9pt). Single `<div class="qchap tX">` with `<h3><span class="n">Ch N</span>Title</h3>` then
   tight bullets / fgrid / tiny tables. No examples.

Fragments are body content only (no `<html>`, `<head>`, `<style>`, no external resources, no `<script>`). Inline SVG is fine.

## Chapter → unit → theme class (use for the chapter header colour)
| Ch | Title | Unit (marks) | theme |
|---|---|---|---|
| 1 Numbers & Quantification, 2 Numbers in day-to-day life | Unit I — Numbers, Quantification & Numerical Applications (10) | t1 |
| 3 Mathematical Logic, 4 Sets, 5 Relations, 6 Sequences & Series | Unit II — Algebra (18) | t2 |
| 7 Calculus | Unit III — Calculus (12) | t3 |
| 8 Combinatorics, 9 Probability | Unit IV — Combinatorics & Probability (10) | t4 |
| 10 Dispersion & Percentiles, 11 Correlation, 12 Regression | Unit V — Descriptive Statistics (10) | t5 |
| 13 Interests & Annuities, 14 Tax & Utility Bills | Unit VI — Basics of Financial Mathematics (15) | t6 |
| 15 Straight Lines, 16 Circle & Parabola | Unit VII — Coordinate Geometry (5) | t7 |
Theory 80 marks + internal assessment (practical/project) 20.

## Required skeleton

Detail and cheat fragments start with:
```html
<section class="chap t2">
  <div class="chead"><div><div class="cnum">Chapter 4 · Unit II Algebra</div><h2>Sets</h2>
    <div class="sub">short list of sub-topics</div></div><div class="cmeta">Unit II · 18 marks</div></div>
  ... content ...
</section>
```
(The theme class on `section` colours everything inside; you may override on individual cards with t1..t7.)

## Component vocabulary (ONLY these classes; see /home/claude/am/style.css)
- Headings (detail): `<h3 class="sh">1. Topic</h3>`, `<h4 class="ssh">Sub-topic</h4>`
- `<div class="def"><div class="dt">Definition</div>…</div>` — definitions / statements of laws
- `<div class="card"><h3>Title</h3>…</div>` — cheat cards (add `t1`…`t7` to recolour)
- `<div class="ex"><div class="q">question…</div><div class="sol">step…<br>… <span class="ans">Answer</span></div></div>`
- `<div class="memo"><h4>🧠 Title</h4>… <span class="big">MNEMONIC</span></div>`
- `<div class="trap"><h4>🪤 Common mistakes</h4><ul>…</ul></div>`
- `<div class="tip"><h4>💡 Exam tip</h4>…</div>`
- 💡 Why note (explains one step of a worked solution; own line right after that step's `</p>`, never inside it; printed open):
  `<details class="why"><summary>Why take 3 out?</summary><div class="wt"><p>rule + mini-step</p></div></details>` — check with `tools/check_why.py`
- `<div class="check"><h4>✅ Self-check</h4><ol><li>Q … <span class="a">→ answer</span></li></ol></div>`
- Maths: inline `<span class="f">…</span>` (serif); display `<div class="fbig">…</div>`;
  fraction `<span class="fr"><span>num</span><span>den</span></span>`; root `√<span class="sq">x+1</span>`;
  powers `x<sup>2</sup>`, subscripts `a<sub>n</sub>`; grid of formulas `<div class="fgrid"><span class="f">…</span>…</div>` (`fgrid c3` = 3 cols).
  Use Unicode: ∈ ∉ ⊂ ⊆ ∪ ∩ ∅ ′ × ÷ ± ≤ ≥ ≠ ≈ ∞ → ⇒ ⇔ ¬ ∧ ∨ ∑ π θ Δ α β ° √ ∛. NEVER use Unicode superscript/subscript digits (²,₁) — use <sup>/<sub>.
- Tables: normal `<table><tr><th>…` (`class="c"` to centre).
- `<span class="pill">tag</span>`, `<div class="lbl">LABEL</div>`, `<span class="k">key word</span>`
- Process: `<div class="flow"><span class="step">A</span><span class="arr">→</span><span class="step">B</span></div>`
- Layout: `<div class="cols">` (2-column flow, cheat sheets), `<div class="two">`/`<div class="three">` grids.
- Figures: `<div class="fig"><svg width=".." height=".." viewBox="..">…</svg><div class="cap">caption</div></div>`.
  SVGs: explicit colours (light background print), font-family Inter/DejaVu Sans, font-size 9–11, keep ≤ 330px wide inside `.two`/cards, ≤ 650px full width.
  Make sure labels don't overlap and geometry is mathematically correct (plot real coordinates).

## Quality bar
- Follow the BOOK's notation, definitions and methods (CBSE marking follows the book). If the book has an error, use the correct maths and add a one-line note.
- Cover every section in the chapter's SECTIONS list and the chapter's Learning Outcomes. Include the book's special content
  (e.g. Bhartiya numeration, real-life applications, spreadsheet functions) where it appears.
- Verify all numerical examples with python before writing them.
- Render and LOOK at your output before finishing:
  `python3 /home/claude/am/render.py detail /home/claude/am/out/chNN_detail.pdf /home/claude/am/frag/chNN_detail.html --png /home/claude/am/prev/chNN_detail`
  (`cheat` / `quick` modes likewise) then Read a few of the PNGs. Fix overflow, overlapping SVG labels, broken symbols, empty space.
  Cheat sheet must fit in ≤ 2 pages; quick block ≤ ~½ page.
- Do not modify style.css or render.py. Do not touch other agents' files.
- Finish with a SHORT report: files written, page counts, anything in the book you found ambiguous/erroneous.
