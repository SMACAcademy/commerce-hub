"""Ch 11 (Correlation) Book-answers questions whose book version shows a figure or a data table: redrawn from the data.
Run: py -3.10 bookfigs_ch11.py   (re-runnable; updates ../frag/ch11_answers.html)
- practice Q6: four scatter diagrams (i)-(iv)            - Case 2: AQI bars + PM2.5 line, Delhi 13-23 Jan 2026
- every question whose book version prints a data table gets that table as an HTML <table> under the question line."""
import os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from svgplot import Plot, FONT
from qfig import put, set_q
F = os.path.join(os.path.dirname(__file__), '..', 'frag', 'ch11_answers.html')
GREEN, RED = '#2e9e44', '#e0443a'


def nums(s):
    return [float(x.replace(',', '')) for x in re.findall(r'(?<![\w.])\d[\d,]*(?:\.\d+)?', re.sub(r'<[^>]+>', ' ', s))]


def qtext(bid):
    s = open(F, encoding='utf-8').read(); b = s.index(f'<div class="ex bq" id="{bid}">')
    return s[b:s.index('<div class="sol">', b)]


def subseq(want, old, bid):
    """assert the numbers `want` appear, in this order, among the numbers of the old question text"""
    want = [float(str(v).replace(',', '')) for v in want]; have = nums(old); it = iter(have)
    assert all(any(abs(w - h) < 1e-9 for h in it) for w in want), (bid, want, have)


def row_table(rows):
    """rows = [(label, [values…]), …] -> book-style table, labels in the first column."""
    out = ''.join(f'<tr><th style="white-space:nowrap">{lab}</th>' + ''.join(f'<td>{v}</td>' for v in vals) + '</tr>' for lab, vals in rows)
    return f'<table class="c">{out}</table>'


def data_q(bid, text, rows):
    """Question line + the book's data table.  On the first run (data still in the old question line) check that the
    table holds exactly the numbers the old line had, in the same order, so the existing answer still matches."""
    old = qtext(bid)
    if f'<!--qfig:{bid}-->' not in old:
        subseq([v for _, vals in rows for v in vals], old, bid)
    put(F, bid, row_table(rows))
    set_q(F, bid, text)


# ---------------- data tables (numbers as printed in the book) ----------------
data_q('cyp-11-1-q3', "Find Karl Pearson's coefficient of correlation between the heights (in inches) of fathers and sons:",
       [("Father's height (in ″)", [67, 66, 65, 68, 69, 71, 70]), ("Son's height (in ″)", [66, 68, 67, 69, 72, 69, 72])])
data_q('cyp-11-1-q4', "Find Karl Pearson's coefficient of correlation between the ages (in years) of husbands and wives:",
       [('Age of husband', [30, 33, 31, 23, 27, 28, 28, 36, 35, 29]), ('Age of wife', [29, 29, 27, 18, 20, 27, 22, 29, 28, 21])])
data_q('cyp-11-1-q6', "Number of pages of a coffee-table book and its price are given below. Find Karl Pearson's coefficient of correlation and interpret the result.",
       [('Number of pages', [20, 40, 60, 80, 100, 120, 140]), ('Cost (in ₹)', [300, 400, 500, 700, 600, 800, 1000])])
data_q('cyp-11-2-q2', "Find Spearman's rank correlation between marks in Mathematics and Economics:",
       [('Maths', [60, 40, 66, 80, 38, 95, 30, 74, 91, 84]), ('Economics', [56, 46, 52, 85, 50, 92, 58, 70, 88, 65])])
data_q('cyp-11-2-q3', "In a singing competition 10 candidates are ranked by three judges as below. (i) Which pair of judges agrees the most? (ii) Which pair disagrees the most?",
       [('Judge 1', [9, 1, 10, 4, 3, 8, 5, 2, 7, 6]), ('Judge 2', [9, 3, 7, 5, 1, 6, 2, 4, 10, 8]), ('Judge 3', [6, 3, 8, 7, 2, 4, 1, 5, 9, 10])])
data_q('cyp-11-2-q4', "Find the coefficient of correlation by Spearman's rank method:",
       [('X', [19, 25, 15, 6, 20, 13, 9, 4, 13, 6]), ('Y', [57, 40, 16, 9, 65, 48, 24, 16, 33, 16])])
data_q('cyp-11-2-q5', "Find Spearman's coefficient of rank correlation:",
       [('Advertisement spend (₹ ’000)', [60, 75, 80, 84, 56, 70, 88, 100]), ('Sales (₹ ’00,000)', [110, 120, 140, 146, 100, 115, 130, 152])])
data_q('practice-q11', "Find the coefficient of correlation by Karl Pearson's method:",
       [('X', [12, 15, 18, 21, 24, 27, 30]), ('Y', [6, 8, 10, 12, 14, 16, 18])])
data_q('practice-q12', "Find Karl Pearson's coefficient of correlation between the heights (in inches) of husbands and wives and interpret the result:",
       [('Height of husband', [78, 75, 72, 71, 70, 70, 69, 68, 67, 65]), ('Height of wife', [74, 71, 70, 68, 67, 65, 64, 63, 66, 62])])
data_q('practice-q13', "Find the coefficient of correlation by Spearman's rank method:",
       [('X', [77, 68, 95, 70, 60, 80, 81, 50]), ('Y', [130, 135, 150, 115, 110, 140, 143, 100])])
data_q('practice-q14', "Find Spearman's rank coefficient of correlation between the weights (in kg) of mothers and daughters:",
       [('Weight of mothers', [70, 78, 76, 74, 73, 70, 73, 58]), ('Weight of daughters', [30, 30, 30, 27, 25, 23, 22, 28])])

# Case 1: the ICC ratings table (team, Test rating, T20 rating), one team per row as in the book
ICC = [('Australia', 128, 265), ('South Africa', 116, 242), ('England', 109, 258), ('India', 104, 272), ('New Zealand', 98, 251),
       ('Sri Lanka', 88, 228), ('Pakistan', 82, 236), ('West Indies', 69, 234), ('Bangladesh', 63, 223)]
old = qtext('case-q1')
if '<!--qfig:case-q1-->' not in old:
    subseq([v for t in ICC for v in t[1:]], old, 'case-q1')
put(F, 'case-q1', '<table class="c"><tr><th>Team</th><th>Rating (Test)</th><th>Rating (T20)</th></tr>'
    + ''.join(f'<tr><td>{t}</td><td>{a}</td><td>{b}</td></tr>' for t, a, b in ICC) + '</table>')
set_q(F, 'case-q1', "The International Cricket Council's men's team ratings for Test cricket and T20 on 1 Feb 2026 are given below. "
      '(1) Which country is top in Test matches, and which in T20? (2) Find the coefficient of correlation by Spearman’s rank method. (3) Interpret the result.')

# ---------------- practice Q6: four scatter diagrams ----------------
LINES = {'(i)': (lambda x: 1.15 * x + 0.3, (0.0, 3.9), [0.8, 1.5, 2.2, 2.9, 3.6]),     # steep rising
         '(ii)': (lambda x: 0.32 * x + 0.5, (0.0, 4.7), [1.4, 2.1, 2.8, 3.6, 4.4]),    # gentle rising
         '(iii)': (lambda x: -0.95 * x + 4.6, (0.2, 4.4), [0.9, 1.7, 2.5, 3.3, 4.1]),  # falling
         '(iv)': (lambda x: 3.6, (0.2, 4.7), [1.6, 2.3, 3.0, 3.7, 4.4])}               # horizontal


def scat(ox, oy, name):
    f, (a, b), xs = LINES[name]
    q = Plot(150, 104, (0, 5), (0, 5), pad=(16, 10, 10, 20), grid=False, ticks=False, axis_names=None)
    q.func(f, a, b, color=GREEN, width=1.6)
    for x in xs:
        assert 0 < f(x) < 5
        q.dot(x, f(x), color=RED, r=2.8)
    q.raw(f'<text x="{q.X(0) - 4:.1f}" y="{q.Y(0) + 10:.1f}" font-size="9" fill="#444" text-anchor="end" {FONT}>O</text>')
    q.raw(f'<text x="75" y="100" font-size="10" fill="#333" text-anchor="middle" {FONT}>{name}</text>')
    return f'<g transform="translate({ox},{oy})">' + ''.join(q.els) + '</g>'


svg = ('<svg width="316" height="222" viewBox="0 0 316 222" xmlns="http://www.w3.org/2000/svg" role="img" '
       'aria-label="Four scatter diagrams: (i) points exactly on a steeply rising line, (ii) points exactly on a gently rising line, '
       '(iii) points exactly on a falling line, (iv) points exactly on a horizontal line">'
       '<rect x="0.5" y="0.5" width="315" height="221" rx="8" fill="#fbfcfe" stroke="#cbd5e1"/>'
       + scat(4, 4, '(i)') + scat(162, 4, '(ii)') + scat(4, 114, '(iii)') + scat(162, 114, '(iv)') + '</svg>')
put(F, 'practice-q6', svg)
set_q(F, 'practice-q6', 'Which of the scatter diagrams below corresponds to r = +1? (a) (i) only (b) (iii) only (c) (i) and (ii) only (d) (iv) only')

# ---------------- Case 2: AQI (bars, right scale 0-500) and PM2.5 (line, left scale 0-400) ----------------
DAYS = list(range(13, 24))
AQI = [360, 353, 343, 354, 400, 440, 410, 378, 330, 322, 282]
PM = [235, 210, 189, 208, 325, 334, 283, 221, 170, 175, 122]
sol = open(F, encoding='utf-8').read()
b = sol.index('id="case-q2"'); sol = sol[b:sol.index('<div class="fa">', b)]
for d, a, p in zip(DAYS, AQI, PM):   # the answer's table must hold the same pairs
    assert f'<td>Jan {d}</td><td>{a}</td><td>{p}</td>' in sol, d

W, H, L, R, T, B = 640, 300, 52, 52, 34, 36
X = lambda i: L + (i + 0.5) * (W - L - R) / len(DAYS)
YL = lambda v: T + (1 - v / 400) * (H - T - B)          # PM2.5 scale
YR = lambda v: T + (1 - v / 500) * (H - T - B)          # AQI scale
e = [f'<rect x="0.5" y="0.5" width="{W - 1}" height="{H - 1}" rx="8" fill="#fff" stroke="#cbd5e1"/>']
for v in range(0, 401, 50):
    e.append(f'<line x1="{L}" y1="{YL(v):.1f}" x2="{W - R}" y2="{YL(v):.1f}" stroke="#eceef4" stroke-width="0.8"/>'
             f'<text x="{L - 5}" y="{YL(v) + 3:.1f}" font-size="8" fill="#555" text-anchor="end" {FONT}>{v}</text>')
for v in range(0, 501, 50):
    e.append(f'<line x1="{W - R}" y1="{YR(v):.1f}" x2="{W - R + 3}" y2="{YR(v):.1f}" stroke="#555" stroke-width="0.8"/>'
             f'<text x="{W - R + 6}" y="{YR(v) + 3:.1f}" font-size="8" fill="#555" {FONT}>{v}</text>')
e.append(f'<line x1="{L}" y1="{T}" x2="{L}" y2="{H - B}" stroke="#555"/><line x1="{W - R}" y1="{T}" x2="{W - R}" y2="{H - B}" stroke="#555"/>'
         f'<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" stroke="#555"/>')
bw = 0.5 * (W - L - R) / len(DAYS)
for i, (d, a) in enumerate(zip(DAYS, AQI)):
    e.append(f'<rect x="{X(i) - bw / 2:.1f}" y="{YR(a):.1f}" width="{bw:.1f}" height="{YR(0) - YR(a):.1f}" fill="{RED}"/>'
             f'<text x="{X(i):.1f}" y="{YR(0) - 6:.1f}" font-size="8.5" font-weight="700" fill="#fff" text-anchor="middle" {FONT}>{a}</text>'
             f'<text x="{X(i):.1f}" y="{H - B + 12:.1f}" font-size="8.5" fill="#333" text-anchor="middle" {FONT}>{d} Jan</text>')
e.append('<polyline points="' + ' '.join(f'{X(i):.1f},{YL(p):.1f}' for i, p in enumerate(PM)) + '" fill="none" stroke="#222" stroke-width="1.8"/>')
for i, p in enumerate(PM):
    up = i == 0 or PM[i - 1] <= p or (i + 1 < len(PM) and PM[i + 1] <= p)
    by = YL(p) - 19 if up else YL(p) + 6            # label box above a peak/ridge point, below a dip
    e.append(f'<circle cx="{X(i):.1f}" cy="{YL(p):.1f}" r="3" fill="#f5b50a" stroke="#222" stroke-width="0.8"/>'
             f'<rect x="{X(i) - 12:.1f}" y="{by:.1f}" width="24" height="13" rx="3" fill="#fff" stroke="#888" stroke-width="0.7"/>'
             f'<text x="{X(i):.1f}" y="{by + 9.5:.1f}" font-size="8.5" fill="#222" text-anchor="middle" {FONT}>{p}</text>')
e.append(f'<text x="14" y="{(T + H - B) / 2:.1f}" font-size="9" fill="#333" text-anchor="middle" transform="rotate(-90 14 {(T + H - B) / 2:.1f})" {FONT}>'
         f'PM2.5 (µg/m<tspan font-size="6.5" dy="-3">3</tspan><tspan dy="3">)</tspan></text>'
         f'<text x="{W - 12}" y="{(T + H - B) / 2:.1f}" font-size="9" fill="#333" text-anchor="middle" transform="rotate(90 {W - 12} {(T + H - B) / 2:.1f})" {FONT}>AQI</text>'
         f'<rect x="{W / 2 - 150}" y="11" width="16" height="9" fill="{RED}"/>'
         f'<text x="{W / 2 - 129}" y="19" font-size="9" fill="#333" {FONT}>AQI (bars, right scale)</text>'
         f'<line x1="{W / 2 + 10}" y1="15.5" x2="{W / 2 + 30}" y2="15.5" stroke="#222" stroke-width="1.8"/><circle cx="{W / 2 + 20}" cy="15.5" r="3" fill="#f5b50a" stroke="#222" stroke-width="0.8"/>'
         f'<text x="{W / 2 + 35}" y="19" font-size="9" fill="#333" {FONT}>PM2.5 (line, left scale)</text>')
svg = (f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" role="img" style="width:{W}px;max-width:none;height:auto" '
       'aria-label="Bar and line graph for Delhi, 13 to 23 January 2026: red bars show the daily AQI (values printed at the foot of each bar, '
       'right scale 0 to 500) and a black line with yellow points shows PM2.5 in micrograms per cubic metre (values in boxes, left scale 0 to 400)">'
       + ''.join(e) + '</svg>')
# full size inside a sideways-scrolling wrapper, so the value labels stay readable on a phone
put(F, 'case-q2', '<div class="tw">' + svg + '</div>', 'PM2.5 levels and AQI in Delhi, 13–23 January 2026 (values as printed in the book’s graph; on a phone, swipe the graph sideways).')
set_q(F, 'case-q2', 'Delhi’s air quality was alarming in January 2026: the AQI slipped into the severe category and PM2.5 was far beyond the '
      'daily permissible limit. Use the graph below. (1) Arrange the AQI and PM2.5 (µg/m<sup>3</sup>) data in a table. (2) Find the coefficient '
      'of correlation by Karl Pearson’s method and then by Spearman’s rank method. Are the two different? Which is more accurate? '
      '(3) Can comparing r<sup>2</sup> and (1 − r<sup>2</sup>) give some idea of how significant the correlation is?')
print('ch11 figures and tables written')
