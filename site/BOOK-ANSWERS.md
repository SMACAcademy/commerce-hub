# Book answers pages — spec

A fourth reading page per chapter, next to Notes · Cheat sheet · One-glance: **✍️ Book answers**. It answers every
exercise question of the textbook **in the book's own order and numbering**, so a student who is stuck on, say, Practice
Exercise Q14 opens the chapter, taps "Practice exercise", taps "14" and has the answer. Web page only (no PDF).

## Where the files go
- One fragment per chapter: `<pack>/src/frag/chNN_answers.html` (same folder as `chNN_detail.html`).
  Applied Maths: `CBSE-11/Applied-Maths/Study-Guides/src/frag/`; the others: `CBSE-1x/<Subject>/src/frag/`.
- `py -3.10 tools/build_site.py` turns each into `site/read/<section>/chNN-answers.html` with the tab bar, the Topics menu
  (one entry per `h3.sh`, sub-entries per `h4.ssh`) and the hub's ✍️ Book answers button on the chapter row.
- Check every fragment with `python tools/check_answers.py <frag>…` — it must print `OK`.

## Which questions
Only the book's **exercises**, never its solved examples:
- **Applied Maths (CBSE Student Support Material)**: every *Check your progress n.m*, the *Practice exercise* (MCQs, short
  and long questions), *Case studies* and *Assertion–Reason* questions, exactly as numbered in the book.
- **NCERT books** (Business Studies, Economics, Accountancy): the end-of-chapter exercise sections in their order —
  e.g. Multiple choice · Short answer · Long answer · Application/case questions · Numerical questions · Projects. For
  projects/activities give a short "how to do it" plan, not a finished project.

## Page skeleton (copy exactly; theme class `tN` = the chapter's theme in its `chNN_detail.html`)
```html
<section class="chap t1">
 <div class="chead"><div><div class="cnum">Chapter 1 · Book answers</div><h2>Numbers and Quantification</h2>
  <div class="sub">Every exercise of the book, in the book's order and numbering, answered step by step.</div></div><div class="cmeta">Unit I · 10 marks</div></div>
 <div class="bqnav"><span>Jump to:</span><a href="#cyp-1-1">Check your progress 1.1</a><a href="#cyp-1-2">1.2</a><a href="#practice">Practice exercise</a><a href="#case">Case studies</a><a href="#ar">Assertion–Reason</a></div>
 <div class="tip"><h4>💡 How to use this page</h4>Find the section and tap the question number. Try the question in your book first, then read the working. Questions are shown in short form: the data and numbers are the book's, the wording is ours.</div>
 <div class="bqtool"></div>

 <h3 class="sh" id="cyp-1-1">✏️ Check your progress 1.1</h3>
 <div class="bqix"><span class="lbl">Q</span><a href="#cyp-1-1-q1">1</a><a href="#cyp-1-1-q2">2</a></div>
 <div class="ex bq" id="cyp-1-1-q1"><div class="q"><span class="qn">1</span><span>Write in decimal notation: (i) (1010101100110)<sub>2</sub> (ii) …</span></div>
  <div class="sol"><p>Multiply each binary digit by its place value 2<sup>n</sup> and add …</p>
   <div class="fa">Answer: (i) <b>5478</b> (ii) <b>2758</b> …</div></div></div>
 …
</section>
```
- **ids**: sections `cyp-1-1`, `cyp-1-2`, `practice`, `case`, `ar` (Maths); NCERT: `mcq`, `short`, `long`, `app`, `num`,
  `project` (or `exercises` when the book has one plain numbered list). Question blocks: `<section-id>-q<N>` (e.g.
  `practice-q14`, `ar-q3`, `short-q5`). Numbers must rise inside a section; sub-parts stay inside their question block.
- Inside a long section (e.g. Practice exercise with MCQs then short then long questions) add `<h4 class="ssh">` sub-heads;
  the `.bqix` index under the `h3` lists every question number of that section (one index per `h3`).
- Every question block has: the number `.qn` exactly as in the book (`14`, `35`, `Case 1`), a short question line, the
  working in `.sol`, and one final line `<div class="fa">Answer: …</div>`.
- **Book key differs or the book has a typo** → `<div class="bk">📕 Book note: the book's key prints … ; the correct answer is … because …</div>`
  inside the `.sol`, before `.fa`. Never copy a wrong key silently.

## Writing rules
1. **Correctness first.** Recompute every number (Python) before writing it. Compare with the book's own answer key;
   where they differ, find out which is right and say so in a Book note.
2. **Question line = short form.** Keep all data/numbers/options needed to recognise and solve it, but in our own short
   wording (≤ ~30 words; a case study scenario in 1–2 lines + its sub-questions). Never paste long passages.
3. **Answers in exam style.** Maths: formula → substitution → working → answer with unit; MCQ: correct option + value +
   one line why; Assertion–Reason: option (a)–(d) + one line why. Theory subjects: answer length that scores full marks for
   that question type (short answer ≈ 3–4 points/60–80 words; long answer = intro line + 5–8 headed points + conclusion;
   numericals fully worked with the table). Original wording, plain English, short sentences; bold the key terms.
4. Use the book's notation and method (CBSE marks by the book). Use `<sup>`/`<sub>`, never ² ₂.
5. Reuse what the chapter's Notes and labs already explain and have verified; a short "See Notes: <topic>" pointer is fine.
6. Components available: `.ex .q .sol`, `.fa`, `.bk`, `table` (a `.tw` scroll wrapper is added for phones), `.memo`,
   `.trap`, `.tip`, lists. No inline widths wider than the column; SVG with `style="width:100%;height:auto"` only if needed.
7. **Never drop a figure the question depends on** (owner, 2026-12-07). If the book's question shows a graph, diagram,
   picture, chart or table, the question block shows it too: tables as `<table>` in the question; pictures **redrawn by us as
   original SVG** from the maths/data (never the book's image), placed right after the question line as
   `<div class="fig qfig">…</div>` (outside `.sol`, so it stays visible when answers are hidden). Use
   `CBSE-11/Applied-Maths/Study-Guides/src/generators/qfig.py` (`put`, `set_q`, `put_after`) from a re-runnable
   `generators/bookfigs_chNN.py` that computes every coordinate; label colours/letters, never the thing the student must find;
   add `role="img" aria-label="…"`.
8. **Explain every jump** (owner, 2026-12-07): wherever the working uses a rule, factorises, substitutes into a formula, splits
   cases or skips a mini-step, add a 💡 Why note on its own line right after that step:
   `<details class="why"><summary>Why divide by x/3?</summary><div class="wt"><p>…</p></div></details>` — summary = a short
   question naming the move; 1–3 short paragraphs = the rule and the missing step with this question's numbers. Insert only;
   `py -3.10 tools/check_why.py FRAG --list` must print OK.
