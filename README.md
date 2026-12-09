# Commerce Study Hub

[![Open the Study Hub](https://img.shields.io/badge/Open%20the-Study%20Hub-2747A6?style=for-the-badge)](https://smacacademy.github.io/commerce-hub/)
[![GitHub stars](https://img.shields.io/github/stars/SMACAcademy/commerce-hub?style=for-the-badge&logo=github&label=Stars&color=F4B400)](https://github.com/SMACAcademy/commerce-hub/stargazers)
[![Website](https://img.shields.io/github/actions/workflow/status/SMACAcademy/commerce-hub/pages.yml?branch=main&style=for-the-badge&label=website)](https://github.com/SMACAcademy/commerce-hub/actions/workflows/pages.yml)
[![Licence: CC BY-NC-SA 4.0](https://img.shields.io/badge/licence-CC%20BY--NC--SA%204.0-555?style=for-the-badge)](LICENSE.md)

**Free study material for CBSE commerce students, Class 11 and Class 12, in one place:** notes, cheat sheets, one-glance
revision, interactive labs, flashcards and practice tests for **Accountancy, Business Studies, Economics and Applied Mathematics**.
No sign-in, no ads, works on any phone and saves for offline.

### 👉 Open it: <https://smacacademy.github.io/commerce-hub/>

[![Commerce Study Hub](site/icons/og.png)](https://smacacademy.github.io/commerce-hub/)

> ⭐ **If the Hub helps you, please star this repository** (button at the top right of this page). It is free, takes ten
> seconds, and it is how other students find the Hub. Sharing the link with a classmate helps just as much.

## What is inside

| Subject | Class 11 | Class 12 |
|---|---|---|
| **Accountancy** (055) | Complete Study Guide, cheat sheets and one-glance revision for all 20 chapters · 11 interactive labs with 632 worked examples · revision flashcards · the **Accounting Universe** business simulator · the **Accountancy Learning App** (level ladders, fresh questions that name your mistake, mock papers) | Accountancy Learning App (practice and tests for all 13 topics); notes coming |
| **Business Studies** (054) | Study guide, cheat sheets and one-glance revision for all 11 chapters, answers to every NCERT exercise, flashcards, project guide | Part A (8 chapters) with project guide; Part B coming |
| **Economics** (030) | Statistics for Economics + Introductory Microeconomics: study guide, cheat sheets, answers, flashcards, project guide (13 chapters) | Introductory Macroeconomics + Indian Economic Development: 14 chapters with current data on India, project guide |
| **Applied Mathematics** (241) | Study guide for all 16 chapters, answers to every textbook exercise, 11 chapter labs + 7 foundation labs, formula flashcards | All 10 chapters: study guide, cheat sheets, answers, 10 interactive labs, practical guide |

Every number in every example is recomputed by a program before it is published, and the textbooks' own misprints are
listed and corrected. Progress (labs, quizzes, flashcards, the last page you read) is saved only in your own browser —
there are no accounts and no database.

## Help make it better

- ✏️ **Found a mistake?** Use the **Report a mistake** button at the end of any page, or
  [open a report](https://github.com/SMACAcademy/commerce-hub/issues/new?template=mistake.yml). It gets fixed for everyone.
- 💬 **Have a doubt or an idea?** Ask in [Discussions](https://github.com/SMACAcademy/commerce-hub/discussions) —
  other students and teachers can answer too.
- 💡 **Want a topic or a feature?** [Ask for it](https://github.com/SMACAcademy/commerce-hub/issues/new?template=request.yml).
- 📤 **Share it** with your class group. Teachers are welcome to use it in class (see the licence).

See [CONTRIBUTING.md](CONTRIBUTING.md) for how reports and contributions are handled.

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
