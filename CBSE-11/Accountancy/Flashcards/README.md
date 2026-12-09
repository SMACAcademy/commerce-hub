# Revision flashcards — Accountancy, Class XI

Open `index.html` (or the 🃏 **Flashcards** pill on a chapter in the Study Hub). Tick the chapters or single topics to revise,
then choose how to practise:

| Mode | What you do |
|---|---|
| ⏱ **10-minute exam-eve sprint** | One timed run: cards you missed come first, then due and new ones, mixed with quick-fire questions. Ends after 10 minutes with a list of what to read once more. The clock stops while you are away. |
| **Random mix** / **In book order** | Flip cards: the question on the front; on the back the answer (key points with a bold head word, a difference table or a format, a memory line), a sample exam question from the Notes worked step by step, the Notes' figure when it helps, a common trap, and links to that topic in the Notes and the lab. Mark **I knew it** or **Not yet**. |
| **Only cards I missed** | Just the cards marked "Not yet". |
| **Fill the gap** | A definition, list or rule with one key piece hidden: say it, flip to check. |
| **Spot the mistake** | 🪤 trap cards: a student's answer with one common slip. Find it, then flip for the slip and the correct answer. |
| **Which entry / which rule? quick-fire** | A short situation and 2–4 choices (Dr or Cr, which book, which error, where in the final accounts …); the reason shows at once. Score and streak; a miss comes back 4 questions later. The 595 questions are the Accountancy labs' drills. |

Cards you miss come back later in the round and first in the next one; known cards return after 1, 3, 7, 14 and 30 days.
Everything is remembered on this device; nothing needs signing in. **🖨 Print and cut**: `print/Flashcards_chNN.pdf` (or
`Flashcards_All.pdf`), A4, 8 cards a sheet, questions on the front pages and answers on the back pages (print double-sided,
flip on the long edge).

All 20 chapters are ready: 584 cards (476 revision cards + 108 trap cards; 127 have a fill-the-gap piece) and 595 quick-fire questions.

| Ch | Chapter | Cards | Trap cards | Gaps |
|---|---|---|---|---|
| 1 | Introduction to Accounting | 20 | 5 | 7 |
| 2 | Basic Accounting Terms | 23 | 6 | 7 |
| 3 | Theory Base of Accounting, Accounting Standards and Ind AS | 33 | 6 | 8 |
| 4 | Bases of Accounting | 17 | 5 | 5 |
| 5 | Accounting Equation | 25 | 6 | 7 |
| 6 | Accounting Procedures: Rules of Debit and Credit | 22 | 4 | 6 |
| 7 | Origin of Transactions: Source Documents and Preparation of Vouchers | 25 | 5 | 7 |
| 8 | Journal | 33 | 6 | 8 |
| 9 | Ledger | 21 | 5 | 6 |
| 10 | Special Purpose Books I: Cash Book | 20 | 5 | 6 |
| 11 | Special Purpose Books II: Other Books | 30 | 6 | 6 |
| 12 | Accounting of Goods and Services Tax (GST) | 27 | 6 | 6 |
| 13 | Bank Reconciliation Statement | 21 | 5 | 5 |
| 14 | Trial Balance | 19 | 6 | 5 |
| 15 | Depreciation | 26 | 6 | 6 |
| 16 | Provisions and Reserves | 19 | 5 | 6 |
| 17 | Rectification of Errors | 23 | 5 | 6 |
| 18 | Financial Statements of Sole Proprietorship | 24 | 5 | 6 |
| 19 | Adjustments in Preparation of Financial Statements | 27 | 6 | 8 |
| 20 | Accounts from Incomplete Records: Single Entry System | 21 | 5 | 6 |

Every card was checked against the verified Notes (`CBSE-11/Accountancy/src/frag`): facts, list items and MCQ / Assertion–Reason
answers with `cite`, every number recomputed in Python and tied to the printed figure with `near`.

For editing:
- `src/chNN.py` = one chapter's cards (Python). Build from the repo root:
  `py -3.10 tools/flashcards/build_cards.py --deck CBSE-11/Accountancy/Flashcards [--only NN]` → `deck/chNN.js` + the deck list in `index.html`.
- `src/import_which.py` → `deck/which.js` (the labs' "Which …?" drills; rerun after a lab drill changes).
- `py -3.10 tools/flashcards/print_cards.py --deck CBSE-11/Accountancy/Flashcards` → `print/*.pdf` (rerun after any deck change).
- Test: `py -3.10 tools/flashcards/test_cards.py --deck CBSE-11/Accountancy/Flashcards [--shots] [--only NN]`. The player is `site/flash/` (shared).
  Details in CLAUDE.md §5b.
