# Revision flashcards — Economics, Class XI

Open `index.html` (or the 🃏 **Flashcards** pill on a chapter in the Study Hub). Tick the chapters or single topics to revise,
then choose how to practise:

| Mode | What you do |
|---|---|
| ⏱ **10-minute exam-eve sprint** | One timed run: cards you missed come first, then due and new ones. Ends after 10 minutes with a list of what to read once more. The clock stops while you are away. |
| **Random mix** / **In book order** | Flip cards: the question on the front; on the back the answer (key points with a bold head word, a difference table or a format, a memory line), a sample exam question from the Notes worked step by step, the Notes' figure when it helps, a common trap, and links to that topic in the Notes. Mark **I knew it** or **Not yet**. |
| **Only cards I missed** | Just the cards marked "Not yet". |
| **Fill the gap** | A definition, list or rule with one key piece hidden: say it, flip to check. |
| **Spot the mistake** | 🪤 trap cards: a student's answer with one common slip. Find it, then flip for the slip and the correct answer. |

Cards you miss come back later in the round and first in the next one; known cards return after 1, 3, 7, 14 and 30 days.
Everything is remembered on this device; nothing needs signing in. **🖨 Print and cut**: `print/Flashcards_chNN.pdf` (or
`Flashcards_All.pdf`), A4, 8 cards a sheet, questions on the front pages and answers on the back pages (print double-sided,
flip on the long edge).

All 13 chapters are ready: 378 cards (311 revision cards + 67 trap cards; 87 have a fill-the-gap piece).

| Ch | Chapter | Cards | Trap cards | Gaps |
|---|---|---|---|---|
| 1 | Introduction | 27 | 5 | 7 |
| 2 | Collection of Data | 26 | 5 | 7 |
| 3 | Organisation of Data | 22 | 6 | 7 |
| 4 | Presentation of Data | 23 | 5 | 7 |
| 5 | Measures of Central Tendency | 33 | 6 | 7 |
| 6 | Correlation | 23 | 5 | 7 |
| 7 | Index Numbers | 21 | 5 | 7 |
| 8 | Use of Statistical Tools | 15 | 3 | 4 |
| 9 | Introduction to Microeconomics | 20 | 6 | 7 |
| 10 | Theory of Consumer Behaviour | 32 | 6 | 8 |
| 11 | Production and Costs | 27 | 5 | 7 |
| 12 | The Theory of the Firm under Perfect Competition | 22 | 5 | 6 |
| 13 | Market Equilibrium | 20 | 5 | 6 |

Every card was checked against the verified Notes (`CBSE-11/Economics/src/frag`): facts, list items and MCQ / Assertion–Reason
answers with `cite`, every number recomputed in Python and tied to the printed figure with `near`.

For editing:
- `src/chNN.py` = one chapter's cards (Python). Build from the repo root:
  `py -3.10 tools/flashcards/build_cards.py --deck CBSE-11/Economics/Flashcards [--only NN]` → `deck/chNN.js` + the deck list in `index.html`.
- `py -3.10 tools/flashcards/print_cards.py --deck CBSE-11/Economics/Flashcards` → `print/*.pdf` (rerun after any deck change).
- Test: `py -3.10 tools/flashcards/test_cards.py --deck CBSE-11/Economics/Flashcards [--shots] [--only NN]`. The player is `site/flash/` (shared).
  Details in CLAUDE.md §5b.
