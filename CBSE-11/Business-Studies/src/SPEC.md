# Business Studies XI (CBSE 054, 2026-27) — study-pack fragment spec

Three colourful A4 PDFs for a CBSE Class XI **Business Studies** student, in the same format as the Accountancy pack
(`../../Accountancy/src/`): a Complete Study Guide (detail), Chapter Cheat Sheets (cheat) and One-Glance Revision (quick).
Goal: *"just by studying the detailed PDF, the student should score 100/100"* (80 theory + 20 project).
Chapter order = the **NCERT textbook "Business Studies — Textbook for Class XI" (Reprint 2026-27)**, 11 chapters.

## Sources (local only, never committed)
- NCERT text, one file per chapter: `_inputs/ncert-kebs1/kebs1NN.raw.txt` (plain) and `kebs1NN.txt` (layout). Read the
  whole chapter before writing. It decides the content, the terms CBSE expects and the order of topics.
- Official CBSE syllabus 2026-27: `_inputs/cbse-syllabus/bst.txt` (Class XI part = lines 45–388). **It decides what is
  examinable.** The syllabus table below is the summary.
- **Copyright:** NCERT text is copyrighted. Write original explanations, original examples and original case studies
  in your own words. Short standard definitions may stay close to the textbook's wording (that is what CBSE marks), but never
  copy paragraphs, activities, case studies or exercise questions. Use new names, places and numbers in every case.

## CBSE syllabus 2026-27 (Class XI) → chapters → theme
Marks are printed for **pairs of units** (merged cells in the CBSE table). Theory 80, project 20, 3 hours.

| Syllabus unit | NCERT chapter(s) | Marks | theme |
|---|---|---|---|
| 1 Evolution and Fundamentals of Business | Ch 1 Business, Trade and Commerce | 16 (Units 1–2) | t1 |
| 2 Forms of Business Organisations | Ch 2 Forms of Business Organisation · Ch 7 Formation of a Company | 16 (Units 1–2) | t1 |
| 3 Public, Private and Global Enterprises | Ch 3 Private, Public and Global Enterprises | 14 (Units 3–4) | t2 |
| 4 Business Services | Ch 4 Business Services | 14 (Units 3–4) | t2 |
| 5 Emerging Modes of Business | Ch 5 Emerging Modes of Business | 10 (Units 5–6) | t3 |
| 6 Social Responsibility of Business and Business Ethics | Ch 6 Social Responsibilities of Business and Business Ethics | 10 (Units 5–6) | t3 |
| 7 Sources of Business Finance | Ch 8 Sources of Business Finance | 20 (Units 7–8) | t4 |
| 8 Small Business and Enterprises | Ch 9 MSME and Business Entrepreneurship | 20 (Units 7–8) | t4 |
| 9 Internal Trade | Ch 10 Internal Trade | 20 (Units 9–10) | t5 |
| 10 International Trade | Ch 11 International Business | 20 (Units 9–10) | t5 |
| 11 Project Work | (prac) Field visit / Case study on a product / Aids to trade / Import-export procedure | 20 | t7 |

Header meta (`.cmeta`): e.g. `Units 1–2 · 16 marks`. Ch 7 header: `Chapter 7 · Unit 2 Forms of Business Organisations`.

### Examinable content per chapter (from the syllabus) — and what is NOT in it
Mark anything the textbook has but the syllabus omits with a small grey `<span class="pill">Not in 2026-27 syllabus — read once</span>`
and keep it short (a few lines). Never drop syllabus items.
- **Ch 1**: history of trade & commerce in India (indigenous banking — hundi/chitty, rise of intermediaries, transport,
  trading communities/merchant corporations, major trade centres, major imports & exports, position of the Indian
  sub-continent in the world economy); business — meaning, characteristics; business vs profession vs employment; objectives
  of business (role of profit, multiple objectives); classification — industry (primary: extractive, genetic; secondary:
  manufacturing [analytical, synthetical, processing, assembling], construction; tertiary) and commerce (trade: internal/external,
  wholesale/retail; auxiliaries: banking, insurance, transport, warehousing, communication, advertising — meaning);
  business risk — concept, nature, causes. *Not listed:* starting a business — basic factors.
- **Ch 2**: sole proprietorship; partnership (concept, types by duration & liability, merits, limitations, registration, deed,
  types of partners: active, sleeping, secret, nominal, by estoppel; minor as partner); HUF business; cooperative societies
  (concept, merits, limitations, types: consumers', producers', marketing, farmers', credit, housing); company (concept,
  features, merits, limitations; private, public, One Person Company); choice of form of business organisation (factors).
- **Ch 3**: public and private sector — concept; forms of public sector enterprises (departmental undertaking, statutory
  corporation, government company — features, merits, limitations); global enterprises — features; joint venture (concept,
  types, benefits); public–private partnership — concept & features. *Check the NCERT text for topics not in the syllabus*
  (e.g. changing role of the public sector) and mark them.
- **Ch 4**: business services — meaning, nature/characteristics, goods vs services, types; banking — types of bank
  accounts (savings, current, recurring, fixed deposit, multiple option deposit), services: bank draft, bank overdraft, cash
  credit; e-banking — meaning, types of digital payments; insurance — principles (utmost good faith, insurable interest,
  indemnity, contribution, subrogation, causa proxima, mitigation of loss), types (life, health, fire, marine — concept);
  postal services (mail, registered post, parcel, speed post, courier); telecom services (utility). *Read once:* warehousing and
  transport sections, types of banks, functions of insurance (keep brief, they support Ch 1 auxiliaries).
- **Ch 5**: e-business — concept, scope (B2B, B2C, intra-B, C2C …), benefits, e-business vs traditional business.
  *Not in syllabus:* online transaction process, payment mechanisms, security & safety, resources for e-business,
  outsourcing/BPO — one short "read once" box at most.
- **Ch 6**: concept of social responsibility; case for social responsibility (and arguments against, briefly); responsibility
  towards owners/investors, workers/employees, consumers, government and community; role of business in environment protection
  (causes of pollution, need for pollution control, role of business); business ethics — concept and elements.
- **Ch 7** (examined in Unit 2): formation of a company — stages (promotion, incorporation, capital subscription [public
  company], commencement of business — check what the NCERT reprint and the Companies Act 2013 currently say), important
  documents (MoA, AoA, prospectus / statement in lieu, declarations, consent of directors, etc.).
- **Ch 8**: business finance — meaning, nature, significance; owners' funds (equity shares, preference shares, retained
  earnings); borrowed funds (debentures and bonds, loans from financial institutions, loans from commercial banks, public
  deposits, trade credit, inter-corporate deposits); owners' vs borrowed funds. *Not in syllabus:* lease financing, commercial
  paper, GDR/ADR/IDR/FCCB, factors affecting choice of source, classification by period — read once.
- **Ch 9**: entrepreneurship development — concept, characteristics, need; process; Start-up India scheme; ways to fund a
  start-up; intellectual property rights and entrepreneurship; MSME as defined by the MSMED Act 2006 (use the **current**
  investment + turnover limits; if the NCERT reprint prints older limits, give both and say which is current — verify the
  revised limits effective 1 April 2025 before printing them); role of small business in India with special reference to rural
  areas; NSIC and DIC.
- **Ch 10**: internal trade — meaning, types (wholesale, retail); services of wholesalers (to manufacturers, to retailers) and
  of retailers (to manufacturers/wholesalers, to consumers); types of retail trade — itinerant (peddlers & hawkers, market
  traders, street traders, cheap jacks) and fixed shops (small: general stores, speciality shops, street stall holders,
  second-hand goods shops, single-line stores); large-scale retailers — departmental stores and chain stores / multiple shops
  (concept, features, merits, limitations, difference); GST — concept and key features. *Read once:* mail order houses, consumer
  cooperative stores, supermarkets, vending machines, role of chambers of commerce.
- **Ch 11**: international trade — concept, internal vs international, benefits (to nations and to firms); export procedure
  (all steps, in order) and import procedure (all steps, in order); documents in international trade (indent, letter of credit,
  shipping order, shipping bill, mate's receipt, bill of lading, certificate of origin, bill of exchange — D/A and D/P …);
  WTO — meaning and objectives. *Not in syllabus:* modes of entry (contract manufacturing, licensing, franchising, joint
  ventures, wholly owned subsidiaries), export promotion measures/SEZ, IMF, World Bank, UNCTAD — read once.

## What you produce (for EACH chapter), in `frag/`
1. `chNN_detail.html` — **Complete study guide chapter** (typically 6–12 A4 pages). Everything examinable, in this order:
   `How this chapter is examined` tip → numbered sections `N.1, N.2 …` following the NCERT order → per section: definition
   (`.def`), features/merits/limitations as numbered lists with **bold heading + one-line explanation**, "distinguish between"
   tables (`Basis | X | Y`, 6–10 bases), examples from Indian business life (original), flow diagrams / classification trees
   (inline SVG or `.flow`) → practice: 10–14 MCQs, 5–6 Assertion–Reason (standard key), 3–5 original **case studies** in the CBSE
   style ("identify the …", "quote the lines …", "explain the value …"), a table of short/long answer questions with key points
   (3, 4 and 6 marks) → `memo` boxes (mnemonics), `trap` boxes (common mistakes), `tip` boxes (how to write the answer) →
   `check` self-test with answers → recap card.
2. `chNN_cheat.html` — **cheat sheet**: 1–2 A4 pages, 2-column cards (`<div class="cols">`), every heading list and difference
   table in compressed form, one mnemonic per list.
3. `chNN_quick.html` — **one-glance block**: ONLY the must-remember lists/differences, ultra compact (≈ ⅓–½ page).
   Single `<div class="qchap tX"><h3><span class="n">Ch N</span>Title</h3>…</div>`. No examples.

Fragments are body content only (no `<html>`, `<head>`, `<style>`, `<script>`, no external resources). Inline SVG is fine;
prefix every SVG id with the chapter (e.g. `b04ar`) to avoid clashes. SVG `font-family="Inter, DejaVu Sans, sans-serif"`.

## Skeleton (detail and cheat) and components
```html
<section class="chap t1">
  <div class="chead"><div><div class="cnum">Chapter 2 · Unit 2 Forms of Business Organisations</div><h2>Forms of Business Organisation</h2>
    <div class="sub">short list of sub-topics</div></div><div class="cmeta">Units 1–2 · 16 marks</div></div>
  ...
</section>
```
Components (`style.css`, sample in `sample_components.html`; same as Accountancy): `h3.sh`, `h4.ssh`, `.def>.dt`,
`.card>h3` (+t1..t7), `.ex>.q+.sol`, `.memo>h4` (+`.big`), `.trap>h4`, `.tip>h4`, `.check>h4+ol>li>.a`, `.flow>.step/.arr`,
`.cols`, `.two`, `.three`, `.fig>svg+.cap`, `.pill`, `.lbl`, `.k`, plain `table`. Model chapter: `frag/ch01_*.html`.

## Answer-writing rules to teach (BST marking)
- Every point = **bold heading** + 1–2 lines of explanation (½ + ½ mark). "Explain any four" → exactly four, numbered.
- Case studies: identify the concept by name, then **quote the line** from the case that shows it.
- "Distinguish" → a table with the **basis** column; 3 marks = 3 bases, 4 marks = 4 bases.
- Assertion–Reason key: (a) both true, R explains A · (b) both true, R does not explain A · (c) A true, R false · (d) A false, R true.

## Quality bar
- Syllabus scope exactly as above. Facts that change (MSME limits, digital payment systems, GST, Companies Act rules,
  WTO membership) must be current as of 2026-27; if the NCERT reprint is out of date, say so in a `Book note` line
  (e.g. "The NCERT reprint still prints …; the current rule is …") — never silently copy an outdated figure.
- Render and LOOK before finishing (Anaconda `python` on this machine; previews are git-ignored):
  `cd CBSE-11/Business-Studies/src && python render.py detail ../../../_preview/bst_chNN_detail.pdf frag/chNN_detail.html --png ../../../_preview/bst_chNN_detail`
  (`cheat` / `quick` likewise), then Read the PNGs. Fix overflowing tables, overlapping SVG labels, broken symbols, big empty
  gaps. Cheat ≤ 2 pages; quick ≤ ½ page. Delete your preview PDFs afterwards (the real ones are built by `build_pdfs.py`).
- Do not modify `style.css`, `render.py` or other chapters' files.
