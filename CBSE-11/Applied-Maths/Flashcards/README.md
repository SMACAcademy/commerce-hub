# Formula flashcards — Applied Mathematics, Class XI

Open `index.html` (or the 🃏 **Flashcards** pill on a chapter in the Study Hub). Tick the chapters or single topics to revise,
then choose how to practise:

| Mode | What you do |
|---|---|
| ⏱ **10-minute exam-eve sprint** | One timed run: cards you missed come first, then due and new ones, mixed with quick-fire questions (two cards, one question). Ends after 10 minutes with a list of what to read once more. The clock stops while you are away. |
| **Random mix** / **In book order** | Flip cards: the question on the front; on the back the formula, a worked sample question (with the Notes' figure when it helps), a common trap and links to the Notes and the lab. Mark **I knew it** or **Not yet**. |
| **Only cards I missed** | Just the cards marked "Not yet". |
| **Fill the gap** | The formula with one piece hidden (a power, a sign, a denominator): say the piece, flip to check. |
| **Spot the mistake** | 🪤 trap cards: a worked answer with one common slip. Find it, then flip for the slip and the correct working. |
| **Which formula? quick-fire** | A short situation and 2–4 choices: pick the formula or method; the reason shows at once. Score and streak; a miss comes back 4 questions later. The ~200 questions are the chapter labs' "Which…?" trainers. |

Cards you miss come back later in the round and first in the next one; known cards return after 1, 3, 7, 14 and 30 days.
Everything is remembered on this device; nothing needs signing in. **🖨 Print and cut**: `print/Flashcards_chNN.pdf` (or
`Flashcards_All.pdf`), A4, 8 cards a sheet, questions on the front pages and answers on the back pages (print double-sided,
flip on the long edge).

All 16 chapters are ready: 568 cards (460 formula cards + 108 trap cards; 172 of the formula cards have a fill-the-gap piece) and 198 quick-fire questions.

For editing:
- `src/chNN.py` = one chapter's cards, in Python so every number is computed and checked against the Notes; `GAPS` there marks
  the fill-the-gap pieces; trap cards are `h.trap(...)`. Build: `py -3.10 src/build_cards.py` → `deck/chNN.js` + the deck list in `index.html`.
- `src/import_which.py` → `deck/which.js` (rerun after a lab's "Which…?" trainer changes).
- `src/print_cards.py` → `print/*.pdf` (rerun after any deck changes).
- `src/build_cards.py`, `src/print_cards.py` and `tests/test_cards.py` are thin wrappers: the engine is `tools/flashcards/` (shared by every subject). The player is `site/flash/` (shared). Test: `py -3.10 tests/test_cards.py [--shots] [--only NN]`. Details in CLAUDE.md §5b.
