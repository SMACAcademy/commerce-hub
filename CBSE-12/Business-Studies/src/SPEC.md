# Business Studies XII (CBSE 054, 2026-27) — study-pack fragment spec

Same pack, components and quality bar as Class 11 Business Studies — read `../../../CBSE-11/Business-Studies/src/SPEC.md`
first; this file only lists what differs. Goal: *"just by studying the detailed PDF, the student should score 100/100"*.

## Sources (local only, never committed)
- NCERT *Business Studies — Part I: Principles and Functions of Management* (Class XII, reprint 2026-27):
  `_inputs/ncert-lebs1/lebs10N.raw.txt` (N = 1…8). Part II (Business Finance and Marketing) is not here yet.
- CBSE curriculum 2026-27: `_inputs/cbse-syllabus/bst.txt`, Class XII = lines 389–760 (Part A: 410–608).
- Copyright: original wording, original cases (new names, firms and places). Each NCERT chapter opens with a real-company
  story (Tata Steel, Toyota, Infosys …) — do not retell those stories; write your own Indian examples.

## Syllabus → chapters → theme (theory 80: Part A 50 + Part B 30; project 20)
Marks are printed for groups of units.

| Ch | Title | CBSE unit | Marks (group) | theme |
|---|---|---|---|---|
| 1 | Nature and Significance of Management | Unit 1 | Units 1–2 · 16 | t1 |
| 2 | Principles of Management | Unit 2 | Units 1–2 · 16 | t1 |
| 3 | Business Environment | Unit 3 | Units 3–4 · 14 | t2 |
| 4 | Planning | Unit 4 | Units 3–4 · 14 | t2 |
| 5 | Organising | Unit 5 | Units 5–8 · 20 | t3 |
| 6 | Staffing | Unit 6 | Units 5–8 · 20 | t3 |
| 7 | Directing | Unit 7 | Units 5–8 · 20 | t4 |
| 8 | Controlling | Unit 8 | Units 5–8 · 20 | t4 |
| 9–12 | Financial Management · Financial Markets · Marketing · Consumer Protection | Units 9–12 | 15 + 15 | t5, t6 (later) |
| prac | Project Work | Unit 13 | 20 | t7 |

Header: `<div class="cnum">Chapter 5 · Unit 5 Organising</div>`, `.cmeta` e.g. `Units 5–8 · 20 marks`.

### Examinable content (CBSE 2026-27)
- **Ch 1**: management — concept, characteristics, objectives (organisational, social, personal), importance; effectiveness vs
  efficiency; management as science, art and profession (features each, and the conclusion); levels — top, middle, lower
  (functions of each); functions — planning, organising, staffing, directing, controlling; coordination — concept,
  characteristics, importance ("essence of management").
- **Ch 2**: principles of management — concept, nature, significance; Fayol's 14 principles (each with meaning, an example
  and the effect of violation); Taylor's scientific management — principles (science not rule of thumb, harmony not
  discord, cooperation not individualism, development of each person to greatest efficiency) and techniques (functional
  foremanship with its 8 foremen, standardisation and simplification of work, method study, motion study, time study,
  fatigue study, differential piece-rate system with a worked wage example); Fayol vs Taylor comparison table. Mental
  revolution.
- **Ch 3**: business environment — concept, features, importance; dimensions — economic, social, technological, political,
  legal (Indian examples); **demonetisation — concept and features** (Nov 2016). Liberalisation/privatisation/globalisation
  and the impact of government policy changes: follow the syllabus wording — mark anything not listed as read once.
- **Ch 4**: planning — concept, features, importance, limitations, process (steps in order); single-use and standing plans;
  types of plans — objectives, strategy, policy, procedure, method, rule, budget, programme (with a "which plan is it?"
  practice set).
- **Ch 5**: organising — concept, importance, process (steps); structure of organisation — functional and divisional
  (meaning, advantages, disadvantages, suitability, with SVG organisation charts); formal and informal organisation
  (features, advantages, disadvantages, comparison); delegation — concept, elements (authority, responsibility,
  accountability), importance; decentralisation — concept, importance; delegation vs decentralisation table.
- **Ch 6**: staffing — concept, importance; staffing as part of human resource management (HRM duties); staffing process
  (steps); recruitment — meaning, sources (internal, external — each with merits and limitations); selection — process
  (steps in order); training and development — concept, importance (to organisation and to employees), training vs
  development vs education; methods — on-the-job and off-the-job; induction, vestibule, apprenticeship, internship training.
- **Ch 7**: directing — concept, characteristics, importance, principles if in the book, elements (supervision,
  motivation, leadership, communication); motivation — concept, process, Maslow's hierarchy of needs (with an SVG pyramid),
  financial and non-financial incentives; leadership — concept, qualities, styles: autocratic/authoritative, democratic,
  laissez-faire (with SVG); communication — concept, process elements, formal (networks) and informal (grapevine),
  barriers (semantic, psychological, organisational, personal) and how to overcome them.
- **Ch 8**: controlling — concept, importance, limitations; relationship between planning and controlling; steps in the
  control process (in order); critical point control and management by exception; techniques: read once if not in the syllabus.

## Exam style to teach (Class 12 papers are case-heavy)
- Every chapter: at least **5 original case studies** in the CBSE format ("Identify the principle/technique/step/function
  … Quote the lines"), plus "Explain any four" answers with bold headings, and "differentiate" tables with a Basis column.
- Also 12–14 MCQs (including picture/statement-matching types), 5–6 Assertion–Reason (standard key), a key-points table for
  3/4/6-mark answers, a self-test and a recap; memo mnemonics for every list (e.g. Fayol's 14).

## Output, rendering and rules
As in the Class 11 spec: `frag/chNN_detail.html` (8–13 pages), `chNN_cheat.html` (≤ 2 pages), `chNN_quick.html` (≤ ½ page).
No `.fbig`/`.f` classes; SVG ids prefixed bNN; render with the Anaconda `python`:
`cd CBSE-12/Business-Studies/src && python render.py detail ../../../_preview/bst12_chNN_detail.pdf frag/chNN_detail.html --png ../../../_preview/bst12_chNN_detail --dpi 70`
— look at every page, fix problems, delete your preview PDFs. Verify changeable facts online (Book note where the reprint
is out of date). Do not edit style.css, render.py, build_pdfs.py, this SPEC or other chapters. No git commands.
