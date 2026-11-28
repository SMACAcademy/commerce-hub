# Commerce Study Hub

Free study material for **CBSE commerce students** — Class 11 now, Class 12 next — in one place.

**Open the website: <https://smacacademy.github.io/commerce-hub/>** (phone, tablet or computer; no sign-in)

| What | Where on the site |
|---|---|
| **Accountancy (CBSE 055, Class XI)** — Complete Study Guide, chapter cheat sheets, one-glance revision, 11 interactive labs with 632 worked examples | Accountancy |
| **Business Studies (CBSE 054, Class XI)** — Complete Study Guide, chapter cheat sheets and one-glance revision for all 11 NCERT chapters, plus a project guide | Business Studies |
| **Economics (CBSE 030, Class XI)** — Statistics for Economics and Introductory Microeconomics: Complete Study Guide (136 pages), chapter cheat sheets, one-glance revision for all 13 chapters, plus a project guide | Class 11 · Economics |
| **Business Studies (CBSE 054, Class XII)** — Part A, Principles and Functions of Management: Complete Study Guide, chapter cheat sheets and one-glance revision for all 8 chapters, plus a project guide (Part B to follow) | Class 12 · Business Studies |
| **Economics (CBSE 030, Class XII)** — Introductory Macroeconomics and Indian Economic Development: Complete Study Guide, chapter cheat sheets and one-glance revision for all 14 chapters, with current data on India, plus a project guide | Class 12 · Economics |
| **Applied Mathematics (CBSE 241, Class XI)** — 150-page study guide, topic cheat sheets, formula summary, 13 interactive labs with 672 worked examples | Maths |
| **Accountancy Learning App** (formerly Accountancy Master) — practice and tests for **Accountancy Class 11 and 12**: level ladders, fresh questions with feedback that names the mistake, simulator labs, case studies, written answers marked point by point, viva, timed mock papers in the CBSE pattern | 🎯 Practise & test on each Accountancy chapter, and "Accountancy · Class 12" |
| **Accounting Universe** — run a business and watch every transaction flow through the journal, ledger, trial balance and final accounts; labs for every chapter and Exam Practice that names your mistakes | Featured, and the 🌐 Practise button on each Accountancy chapter |
| Coming next | Business Studies 12 Part B, Accountancy 12 notes |

Progress (labs, quizzes, the last page you read) is saved only in your own browser. There are no accounts and no database.
"Save for offline" on the site keeps a subject on your device.

Not an official CBSE or NCERT publication — always check the latest syllabus. Licence: [CC BY-NC-SA 4.0](LICENSE.md)
(free to use and share for learning, not for sale).

---

## For contributors

Everything is plain HTML, CSS and JavaScript plus Python build scripts; the PDFs are printed from HTML.
`CLAUDE.md` holds the full conventions, quality rules and checklists (written for Claude Code, useful for humans too).

**Source material never goes into this repository.** Books, PDFs and class notes used to write new content go in
`_inputs/` (git-ignored, like the older `reference/` and `class-notes/` folders).

**Publishing.** Every push to `main` runs `.github/workflows/pages.yml`: `tools/publish_site.py` collects exactly what
the home page links to (and what those pages need), checks every link and that nothing private is included, and
deploys it to GitHub Pages. If a check fails, the live site stays as it was. To preview the published site locally:

```bash
py -3.10 tools/publish_site.py --out ../commerce-hub-site
```

**Study Hub on this computer** (with a simple login, e.g. for a phone on the same Wi-Fi): `py -3.10 tools/serve_site.py`,
then open http://127.0.0.1:8800/ — see `site/README.md`.

Rebuilding (requirements: Python 3, `pip install playwright openpyxl pillow`, `python -m playwright install chromium`,
poppler-utils, fonts Inter + Noto Color Emoji):

```bash
cd CBSE-11/Applied-Maths/Labs/src && python3 rebuild_all.py --test        # Applied Maths labs
cd CBSE-11/Accountancy/Labs/src && python3 rebuild_all.py --test          # Accountancy labs
cd CBSE-11/Applied-Maths/Study-Guides/src && python3 build_pdfs.py all    # Applied Maths PDFs
cd CBSE-11/Accountancy/src && python3 build_pdfs.py all                   # Accountancy PDFs
python3 tools/build_site.py                                               # Study Hub catalog + reading pages
node --test "Accounting-Universe/tests/*.test.js"                         # Accounting Universe engine
cd Accountancy-Master && npm ci && AM_EXPORT=1 AM_BASE_PATH=/commerce-hub/accountancy npm run build   # Accountancy Learning App (Node 22)
```
