"""Original figures / full data for Ch 9 (Probability) questions whose book version is a picture or a table.
Run: py -3.10 bookfigs_ch09.py   (re-runnable; updates ../frag/ch09_answers.html)"""
import os, sys
from fractions import Fraction as Fr
sys.path.insert(0, os.path.dirname(__file__))
from svgplot import FONT
from qfig import put, set_q
F = os.path.join(os.path.dirname(__file__), '..', 'frag', 'ch09_answers.html')

# CYP 9.3 Q2 — the book's joint-probability table (rows Male/Female, columns Have pets / Do not have pets / Total)
J = {('Male', 'Have pets'): Fr('0.41'), ('Male', 'Do not have pets'): Fr('0.08'),
     ('Female', 'Have pets'): Fr('0.45'), ('Female', 'Do not have pets'): Fr('0.06')}
rows, cols = ('Male', 'Female'), ('Have pets', 'Do not have pets')
rt = {r: sum(J[r, c] for c in cols) for r in rows}; ct = {c: sum(J[r, c] for r in rows) for c in cols}
assert (rt['Male'], rt['Female'], ct['Have pets'], ct['Do not have pets']) == (Fr('0.49'), Fr('0.51'), Fr('0.86'), Fr('0.14'))
assert sum(rt.values()) == 1 and J['Male', 'Have pets'] / ct['Have pets'] == Fr(41, 86)
f = lambda v: f'{float(v):g}'
tab = ('<table class="c" style="width:auto;margin:4px auto"><tr><th></th>' + ''.join(f'<th>{c}</th>' for c in cols) + '<th>Total</th></tr>'
       + ''.join(f'<tr><td><b>{r}</b></td>' + ''.join(f'<td>{f(J[r, c])}</td>' for c in cols) + f'<td>{f(rt[r])}</td></tr>' for r in rows)
       + '<tr><td><b>Total</b></td>' + ''.join(f'<td>{f(ct[c])}</td>' for c in cols) + f'<td>{f(sum(rt.values()))}</td></tr></table>')
put(F, 'cyp-9-3-q2', tab)
set_q(F, 'cyp-9-3-q2', 'From the data in the table (probabilities for a person chosen at random), find the probability that a randomly '
      'selected person is male, given that the person owns a pet.')

# Case study 4 — the book shows a "Deck of cards" chart: 4 suits, each with an Ace, number cards 2–10 and face cards J, Q, K
SUITS = (('Hearts', '♥', '#d62839'), ('Diamonds', '♦', '#d62839'), ('Spades', '♠', '#222'), ('Clubs', '♣', '#222'))
RANKS = ['A'] + [str(n) for n in range(2, 11)] + ['J', 'Q', 'K']
assert len(RANKS) * len(SUITS) == 52
groups = ((0, 1, 'Ace'), (1, 10, 'Number cards 2–10'), (10, 13, 'Face cards'))
cw, chh, gap, lx, top = 20, 28, 2, 74, 34
def cx(i):                                   # extra gap between the three groups
    return lx + i * (cw + gap) + (6 if i >= 1 else 0) + (6 if i >= 10 else 0)
W = cx(12) + cw + 8; H = top + 4 * (chh + 6) + 22
el = [f'<rect x="0" y="0" width="{W}" height="{H}" rx="8" fill="#f3f8ee"/>']
for a, b, name in groups:
    x1, x2 = cx(a), cx(b - 1) + cw
    n = (b - a) * 4
    el.append(f'<line x1="{x1}" y1="{top - 6}" x2="{x2}" y2="{top - 6}" stroke="#666" stroke-width="1"/>')
    el.append(f'<text x="{(x1 + x2) / 2:.1f}" y="{top - 11}" font-size="9" fill="#333" text-anchor="middle" font-weight="700" {FONT}>'
              f'{name if b - a > 1 else "Aces"} ({n})</text>')
for k, (sname, sym, col) in enumerate(SUITS):
    y = top + k * (chh + 6)
    el.append(f'<text x="6" y="{y + chh / 2 + 4:.1f}" font-size="9.5" fill="{col}" font-weight="700" {FONT}>{sym} {sname}</text>')
    for i, r in enumerate(RANKS):
        x = cx(i)
        el.append(f'<rect x="{x}" y="{y}" width="{cw}" height="{chh}" rx="3" fill="#fff" stroke="#9aa3b2" stroke-width="0.9"/>')
        el.append(f'<text x="{x + cw / 2:.1f}" y="{y + 12}" font-size="9" fill="{col}" text-anchor="middle" font-weight="700" {FONT}>{r}</text>')
        el.append(f'<text x="{x + cw / 2:.1f}" y="{y + 24}" font-size="10" fill="{col}" text-anchor="middle" {FONT}>{sym}</text>')
el.append(f'<text x="{W / 2:.1f}" y="{H - 7}" font-size="9" fill="#333" text-anchor="middle" {FONT}>'
          f'4 suits × 13 cards = 52 · red: ♥ ♦ (26) · black: ♠ ♣ (26)</text>')
svg = (f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" role="img" '
       'aria-label="A standard deck of 52 cards: four suits, hearts and diamonds in red, spades and clubs in black; each suit has an Ace, '
       'number cards 2 to 10 and face cards Jack, Queen, King">' + ''.join(el) + '</svg>')
put(F, 'case-q26', svg, 'A standard deck: 4 Aces, 36 number cards, 12 face cards.')
set_q(F, 'case-q26', 'Case study 4 — Card selection. Two cards are drawn successively from a standard deck of 52 cards (chart below) '
      'without replacement. (a) Find P(the 2nd card is a Queen | the 1st card is a Queen). (b) Find P(both cards are Spades). '
      '(c) Find P(at least one card is a Spade). (d) Explain, using part (a), why these two events are not independent.')
print('ch09 figures written')
