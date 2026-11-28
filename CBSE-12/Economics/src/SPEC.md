# Economics XII (CBSE 030, 2026-27) — study-pack fragment spec

Same pack, components and quality bar as Class 11 Economics — read `../../../CBSE-11/Economics/src/SPEC.md` first (numbers
computed in Python, diagrams drawn from computed coordinates, no `.fbig`/`.f`, `<sup>`/`<sub>` only, render and look at every
page); this file lists only what differs. Goal: *"just by studying the detailed PDF, the student should score 100/100"*.

## Sources (local only, never committed)
- **Introductory Macroeconomics** (NCERT, Class XII, reprint 2026-27): `_inputs/ncert-leec1/leec10N.raw.txt` (N = 1…6),
  glossary `leec1gl.raw.txt`.
- **Indian Economic Development** (NCERT, printed as a Class XI book; CBSE examines it in Class XII):
  `_inputs/ncert-keec1/keec1dd/keec10N.raw.txt` (N = 1…8), glossary `keec1gl.raw.txt`.
- CBSE curriculum 2026-27: `_inputs/cbse-syllabus/eco.txt`, Class XII = lines 200–330; project topics after line 440.
- Copyright: original words, original examples and original data; data tables of India's economy must be current figures from
  official sources (MoSPI/NSO, RBI, Union Budget, Economic Survey, PLFS, World Bank/UNDP), cited with year — never copied
  from the textbook's tables.

## Syllabus → chapters → theme (theory 80 = Part A Macro 40 + Part B IED 40; project 20)

| Hub ch | Book | Title | CBSE unit | Marks | theme |
|---|---|---|---|---|---|
| 1 | Macro Ch 1 | Introduction | Unit 1 National Income and Related Aggregates | 10 | t1 |
| 2 | Macro Ch 2 | National Income Accounting | Unit 1 | 10 | t1 |
| 3 | Macro Ch 3 | Money and Banking | Unit 2 Money and Banking | 6 | t2 |
| 4 | Macro Ch 4 | Determination of Income and Employment | Unit 3 | 12 | t3 |
| 5 | Macro Ch 5 | Government Budget and the Economy | Unit 4 | 6 | t4 |
| 6 | Macro Ch 6 | Open Economy Macroeconomics | Unit 5 Balance of Payments | 6 | t5 |
| 7 | IED Ch 1 | Indian Economy on the Eve of Independence | Unit 6 Development Experience (1947-90) and Economic Reforms since 1991 | 12 | t6 |
| 8 | IED Ch 2 | Indian Economy 1950–1990 | Unit 6 | 12 | t6 |
| 9 | IED Ch 3 | Liberalisation, Privatisation and Globalisation: An Appraisal | Unit 6 | 12 | t6 |
| 10 | IED Ch 4 | Human Capital Formation in India | Unit 7 Current Challenges facing Indian Economy | 20 | t3 |
| 11 | IED Ch 5 | Rural Development | Unit 7 | 20 | t3 |
| 12 | IED Ch 6 | Employment: Growth, Informalisation and Other Issues | Unit 7 | 20 | t3 |
| 13 | IED Ch 7 | Environment and Sustainable Development | Unit 7 | 20 | t3 |
| 14 | IED Ch 8 | Comparative Development Experiences of India and its Neighbours | Unit 8 | 8 | t4 |

Header: `<div class="cnum">Chapter 4 · Unit 3 Determination of Income and Employment</div>`; `.sub` starts with the book
chapter ("NCERT Macroeconomics Ch 4 · …" or "NCERT Indian Economic Development Ch 3 · …"); `.cmeta` e.g. `Unit 3 · 12 marks`.

### Examinable content (CBSE 2026-27)
- **Ch 1–2 (Unit 1)**: what macroeconomics is; consumption and capital goods, final and intermediate goods, stocks and flows,
  gross investment and depreciation; circular flow of income (two-sector, SVG); methods of calculating national income —
  value added (product), expenditure, income — each with worked numericals and the precautions/items excluded; aggregates
  GNP, NNP, GDP, NDP at market price and factor cost (all conversions: NFIA, depreciation, net indirect taxes), real vs
  nominal GDP, GDP deflator (worked), GDP and welfare (limitations). 8–12 numericals in the CBSE styles (find NI by two
  methods, find missing items, "national income from the data").
- **Ch 3 (Unit 2)**: money — meaning, functions; supply of money (currency with the public + net demand deposits; M1 etc. as
  the book has); money creation by commercial banks (deposit multiplier = 1/LRR, worked rounds table); RBI as central
  bank — bank of issue, government's bank, bankers' bank, credit control: bank rate, CRR, SLR, repo, reverse repo, open
  market operations, margin requirement (current values: verify online — repo, SDF, CRR, SLR as of the latest RBI policy).
- **Ch 4 (Unit 3)**: aggregate demand and components; consumption function, APC/MPC, APS/MPS (relations, worked tables);
  short-run equilibrium output (AD = AS and S = I approaches, SVGs from computed lines); investment multiplier (k = 1/(1 −
  MPC) = 1/MPS) with worked numericals and the mechanism table; full employment and involuntary unemployment; excess and
  deficient demand — meaning, effects, measures (government spending, taxes, money supply; RBI tools).
- **Ch 5 (Unit 4)**: government budget — meaning, objectives, components; revenue receipts (tax, non-tax) vs capital
  receipts; revenue vs capital expenditure; balanced, surplus, deficit budgets; revenue deficit, fiscal deficit, primary
  deficit (formulas and worked numericals; implications); current Union Budget figures for illustration (verify online,
  give the year). Plan/non-plan classification only if the book still has it (it was abolished in 2017-18 — Book note).
- **Ch 6 (Unit 5)**: balance of payments — meaning, current and capital account components, autonomous and accommodating
  transactions, BoP surplus and deficit; foreign exchange rate — meaning, fixed and flexible (floating) rates, managed
  floating; determination of the exchange rate in a free market (demand and supply of foreign exchange, SVG), merits and
  demerits of fixed and flexible rates. Open-economy multiplier and the trade balance algebra: read once if present.
- **Ch 7–9 (Unit 6)**: state of the economy on the eve of independence (agriculture, industry, foreign trade, demography,
  occupational structure, infrastructure); the Indian economic system and the common goals of the Five Year Plans (growth,
  modernisation, self-reliance, equity); agriculture (land reforms, Green Revolution, subsidies — institutional aspects and
  new agricultural strategy), industry (IPR 1956, small-scale industry — role and importance), foreign trade (import
  substitution); the 1991 crisis and the reforms — liberalisation, privatisation (disinvestment), globalisation (WTO,
  outsourcing) — features and an appraisal; **demonetisation and GST — concepts** (verify current GST structure: rates
  rationalised from 22 Sep 2025).
- **Ch 10–13 (Unit 7)**: human capital — how people become a resource, role in growth, education sector growth in India
  (current GER/expenditure data, NEP 2020); rural development — credit (sources, NABARD, SHGs, microfinance), agricultural
  marketing, role of cooperatives, diversification, organic farming; employment — workforce participation rates, formal and
  informal sector, trends (current PLFS data), problems and policies; sustainable development — environment, effects of
  development on resources and environment, global warming (current data and India's commitments: verify online).
- **Ch 14 (Unit 8)**: India, Pakistan and China — development paths, growth, population, sectoral composition, human
  development indicators (HDI, life expectancy, literacy, poverty) — **use the latest official/World Bank/UNDP figures** with
  the year, and a comparative table + charts drawn from those numbers.

## Output
`frag/chNN_detail.html` (7–13 pages; Ch 2 and 4 may need more), `chNN_cheat.html` (≤ 2 pages), `chNN_quick.html` (≤ ½ page).
Practice per chapter: 12–14 MCQs, 5–6 Assertion–Reason, 3–5 original case/data-based questions, numerical practice with
answers (Part A), key-points table, self-test, recap. SVG ids prefixed eNN (e.g. e04). Render with the Anaconda `python`:
`cd CBSE-12/Economics/src && python render.py detail ../../../_preview/eco12_chNN_detail.pdf frag/chNN_detail.html --png ../../../_preview/eco12_chNN_detail --dpi 70`.
Do not edit style.css, render.py, build_pdfs.py, the SPECs or other chapters. No git commands.
