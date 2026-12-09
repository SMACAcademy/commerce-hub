# Revision tools after the formula flashcards: plan, ranked by value (2026-12-07)

> **Status (2026-12-07):** ideas 1–5 are built, all in `Flashcards/index.html` and tested by `tests/test_cards.py`:
> 1 quick-fire (198 questions from 14 chapters; Ch 5 and Ch 9 have no lab trainer), 2 trap cards (every chapter),
> 3 the 10-minute sprint, 4 fill-the-gap (`GAPS` in each chapter file), 5 printable PDFs in `print/`.
> Idea 6 is built (2026-12-09), and wider than planned: Accountancy (584 cards + 595 quick-fire questions from the labs), Business Studies (309) and Economics (378), all on the same player and one shared engine (`tools/flashcards/`). See CLAUDE.md §5b.

The formula flashcards (all 16 chapters) check **"do I remember the formula?"**. Marks are also lost in two other places:
**choosing the method** for a worded question, and **small slips** in working that is otherwise right. The tools below go after
those, in order of how many marks they are likely to save for the effort. All of them live in the same flashcard page, use the
same topic picker (whole chapters or single topics, random or in order) and save progress on the device.

| # | Tool | What the student does | Value: why it matters | Effort | Source of the content |
|---|------|------------------------|------------------------|--------|-----------------------|
| 1 | **"Which formula?" rapid round** | Reads a short real situation ("A car loan is repaid by 36 EMIs…") and taps the formula or method; sees why at once; score + streak | **Highest.** Picking the method is where students freeze; case-study and competency questions are exactly this skill. Covers every chapter in minutes a day | Medium | ~200 situations already written and checked in the 11 chapter labs' "Which…?" trainers, imported (no retyping) |
| 2 | **Spot-the-mistake (trap) cards** | Sees a worked line with ONE common slip, finds it, flips: the correction and the rule | **High.** The 🪤 boxes list the exact slips that cost marks (× (1 + i) forgotten for an annuity due, [−2.3] = −2, n left in years, (uv)′ = u′v′ …) | Medium–high (written per chapter) | The 🪤 "Common mistakes" boxes of every chapter's Notes and cheat sheet; numbers computed in Python |
| 3 | **Exam-eve sprint** | One button: a 10-minute timed run of only the cards marked "Not yet" or due, all chapters; a list of what is still weak at the end | **Medium–high** the week before the exam; turns the saved progress into a focused last revision | Low | The progress the cards already save |
| 4 | **Fill-the-gap formulas** | The formula with one piece hidden (a power, a sign, a denominator); recall it, tap to check | **Medium.** Catches the half-remembered formula: 1 − (1 + i)<sup>−n</sup> vs (1 + i)<sup>n</sup> − 1, n − 1 vs n | Low–medium | A `gap` marked on existing cards |
| 5 | **Printable cut-out cards** | A4 PDF, 8 cards a sheet, question on the front, answer on the back (print double-sided) | **Medium–low:** revision away from the screen, in the bus, with friends | Low | The same decks |
| 6 | **Accountancy flashcards** (Class 11, 20 chapters) | Same player: golden rules, formats, depreciation and provision rules, BRS items, adjustments | **High for the other subject**, but it is a full new deck of the size of the Maths one | High | Accountancy Notes and labs (verified) |

## Order of work
1, 2, 3 first (the three biggest gains), then 4 and 5 (cheap once 1–3 exist), then 6 as its own phase, chapter by chapter like Maths.

## How each is built (so it stays correct)
- **1** `src/import_which.py` opens each chapter lab in a headless browser, reads its trainer list (question, options, answer, why) and
  writes `deck/which.js`. Each item keeps its chapter and the lab topic, so the topic picker filters it. Re-run after a lab changes.
  Player: a "Which formula?" mode beside the flip cards: 4 options (the right one plus 3 from the same chapter's list), instant
  feedback with the why, score and streak, missed situations come back later.
- **2** Cards with `kind: 'trap'` in the same `src/chNN.py` files: front = a short worked line containing one slip ("Find the error");
  back = the corrected line, the rule, and the right answer, all computed in Python. They join the normal rounds and can be filtered
  ("Trap cards only").
- **3** A button on the start screen; uses the saved `k` (box, due day). Timer can be paused; no score pressure.
- **4** Optional `gap` on a card (the exact piece of the formula to hide); a "Fill the gap" mode shows the formula with a box.
- **5** `src/print_cards.py` writes an A4 HTML page per deck and prints it with Playwright (like the other PDFs), fronts and backs on
  facing pages in mirror order for double-sided printing.
- Every tool gets checks in `tests/test_cards.py` (every item renders at 390 px and 1280 px, answers match, progress saves).
