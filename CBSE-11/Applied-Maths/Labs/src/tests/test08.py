import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
import json

# ================= upgrade 2026-12-06: independent Python answers for the example dropdowns =================
import re, html as _html
from fractions import Fraction as Fr
from math import comb, perm, factorial as fa, gcd, prod, lcm
from itertools import permutations, combinations, product as iprod
from collections import Counter
from functools import lru_cache
XB_TABS = {'count':['ct'], 'perm':['pm'], 'comb':['cb'], 'space':['sp'], 'venn':['vn', 'tr']}
VOWELS = set('AEIOU')
def close(a, b, rel): a, b = float(a), float(b); return abs(a - b) <= rel * max(1.0, abs(b)) or abs(a - b) <= 1e-12
def multinom(w): c = Counter(w); return fa(len(w)) // prod(fa(v) for v in c.values())
def numbers(digits, k, rep, cond=lambda s: True):
    it = iprod(digits, repeat=k) if rep else permutations(digits, k)
    return sum(1 for s in it if (k == 1 or s[0] != 0) and cond(s))
@lru_cache(None)
def word_count(w, mode):
    seen = set(); n = 0
    for p in permutations(w):
        if p in seen: continue
        seen.add(p); pos = [i for i, ch in enumerate(p) if ch in VOWELS]
        tog = pos == list(range(pos[0], pos[0] + len(pos))) if pos else True
        if mode == 'together' and tog: n += 1
        if mode == 'never' and not tog: n += 1
        if mode == 'noTwo' and all(b - a > 1 for a, b in zip(pos, pos[1:])): n += 1
    return n
@lru_cache(None)
def rank(w): return sorted(set(permutations(w))).index(tuple(w)) + 1
# sample spaces and events (written independently of the lab)
DIE = list(range(1, 7)); DICE = [(a, b) for a in DIE for b in DIE]; DICE3 = [(a, b, c) for a in DIE for b in DIE for c in DIE]
COINS = [''.join(t) for t in iprod('HT', repeat=3)]; KIDS = ['bb', 'bg', 'gb', 'gg']
CARDS = [(r, s) for s in ['hearts', 'diamonds', 'spades', 'clubs'] for r in ['A'] + [str(i) for i in range(2, 11)] + ['J', 'Q', 'K']]
SPACES = {'die':DIE, 'dice':DICE, 'dice3':DICE3, 'coins':COINS, 'kids':KIDS, 'cards':CARDS, 'num10':list(range(1, 11)), 'num30':list(range(1, 31))}
isprime = lambda n: n > 1 and all(n % d for d in range(2, int(n ** .5) + 1))
EV = {'even':lambda o: o % 2 == 0, 'odd':lambda o: o % 2 == 1, 'prime':isprime, 'gt4':lambda o: o > 4, 'm3':lambda o: o % 3 == 0, 'six':lambda o: o == 6, 'ev8':lambda o: o in (2, 4, 6, 8),
  's7':lambda o: sum(o) == 7, 'dbl':lambda o: o[0] == o[1], 's10p':lambda o: sum(o) >= 10, 's8':lambda o: sum(o) == 8, 'sprime':lambda o: isprime(sum(o)), 's4m':lambda o: sum(o) % 4 == 0,
  's9':lambda o: sum(o) == 9, 'sev':lambda o: sum(o) % 2 == 0, 'p12':lambda o: o[0] * o[1] == 12, 'six1':lambda o: 6 in o, 'f6':lambda o: o[0] == 6, 't6p':lambda o: sum(o) >= 6,
  'h2p':lambda o: o.count('H') >= 2, 't1':lambda o: o[0] == 'T', 'h1':lambda o: o.count('H') == 1, 'h1p':lambda o: 'H' in o, 'same':lambda o: len(set(o)) == 1, 'l3h':lambda o: o[2] == 'H',
  'bb':lambda o: o == 'bb', 'b1p':lambda o: 'b' in o, 'eb':lambda o: o[0] == 'b', 'mix':lambda o: o in ('bg', 'gb'),
  'K':lambda c: c[0] == 'K', 'H':lambda c: c[1] == 'hearts', 'face':lambda c: c[0] in 'JQK' and c[0] != '10', 'red':lambda c: c[1] in ('hearts', 'diamonds'), 'black':lambda c: c[1] in ('spades', 'clubs'),
  'sp':lambda c: c[1] == 'spades', 'ace':lambda c: c[0] == 'A', 'Q':lambda c: c[0] == 'Q'}
def space(p):
    S, A = SPACES[p['ex']], EV[p['a']]; B = EV[p['b']] if p.get('b') else (lambda o: False); m = p.get('m', 'p')
    if m == 'given': Bs = [o for o in S if B(o)]; return Fr(sum(1 for o in Bs if A(o)), len(Bs))
    f = {'p':lambda o: A(o), 'not':lambda o: not A(o), 'or':lambda o: A(o) or B(o), 'and':lambda o: A(o) and B(o), 'nor':lambda o: not A(o) and not B(o)}[m]
    return Fr(sum(1 for o in S if f(o)), len(S))
def venn(p):
    F = lambda x: Fr(str(x)); a, b = F(p['a']), F(p['b']); ab = F(p['ab']) if p.get('ab') is not None else a + b - F(p['un'])
    N = Fr(p['N']) if p.get('N') is not None else Fr(1); un = a + b - ab
    return {'union':un / N, 'both':ab / N, 'onlyA':(a - ab) / N, 'exactly':(a + b - 2 * ab) / N, 'neither':(N - un) / N, 'AgB':ab / b, 'BgA':ab / a}[p['ask']]
def draw2(p):
    balls = ['r'] * p['r'] + ['b'] * p['b']; n = len(balls)
    pairs = list(iprod(range(n), repeat=2)) if p.get('rep') else [(i, j) for i in range(n) for j in range(n) if i != j]
    ok = {'rr':lambda x, y: x == y == 'r', 'rb':lambda x, y: x != y, 'atleast':lambda x, y: 'r' in (x, y)}[p['ask']]
    return Fr(sum(1 for i, j in pairs if ok(balls[i], balls[j])), len(pairs))
def indep(p):
    a, b = Fr(str(p['pa'])), Fr(str(p['pb']))
    return {'both':a * b, 'none':(1 - a) * (1 - b), 'atleast':1 - (1 - a) * (1 - b)}[p['ask']]
def ints(q): return [int(x) for x in re.findall(r'\d+', _html.unescape(re.sub(r'<[^>]+>', ' ', q)))]
def solve(kind, p, q):
    """answer of a dropdown item from its question / parameters, never using the lab's own numbers of the answer"""
    if kind == 'boxes':
        m = re.search(r'How many (\d)-digit numbers can be formed from ([\d, ]+) (without|with) ', q)
        if m: return numbers([int(x) for x in m.group(2).split(',')], int(m.group(1)), m.group(3) == 'with')
        m = re.search(r'owns (\d+) shirts, (\d+) trousers and (\d+) pairs', q)
        if m: return prod(int(x) for x in m.groups())
        return None
    if kind == 'cases':
        m = re.search(r'(\d+) novels, (\d+) comics or (\d+) biographies', q)
        return sum(int(x) for x in m.groups()) if m else None
    if kind == 'npr': return perm(p['n'], p['r'])
    if kind == 'ncr': return comb(p['n'], p['r'])
    if kind == 'word': return multinom(p['w'])
    if kind in ('together', 'never', 'noTwo'): return word_count(p['w'], kind)
    if kind == 'rank': return rank(p['w'])
    if kind == 'begin':
        ws = set(permutations(p['w'])); return sum(1 for x in ws if x[0] == p['L'] and (not p.get('notEnd') or x[-1] != p['notEnd']))
    if kind == 'paths': return comb(p['R'] + p['U'], p['R'])
    if kind == 'groups': return prod(comb(n, r) for n, r, *_ in p['parts']) * (fa(sum(r for _, r, *_ in p['parts'])) if p.get('arrange') else 1)
    if kind == 'geo':
        n, m = p['n'], p.get('m') or 0
        return comb(n, 2) - comb(m, 2) + (1 if m >= 2 else 0) if p['ask'] == 'lines' else comb(n, 3) - comb(m, 3)
    if kind == 'diag': return sum(1 for i, j in combinations(range(p['n']), 2) if (j - i) % p['n'] not in (1, p['n'] - 1))
    if kind == 'crep': return sum(1 for c in iprod(range(p['r'] + 1), repeat=p['n']) if sum(c) == p['r'])
    if kind == 'space': return space(p)
    if kind == 'venn': return venn(p)
    if kind == 'draw2': return draw2(p)
    if kind == 'indep': return indep(p)
    return None  # 'custom': checked against EXPX only
def inq(kind, p, q):
    nums = ints(q); dec = re.findall(r'\d*\.\d+', q)
    need = {'npr':[p.get('n'), p.get('r')], 'ncr':[p.get('n'), p.get('r')], 'paths':[p.get('R'), p.get('U')], 'diag':[p.get('n')], 'crep':[p.get('n'), p.get('r')], 'geo':[p.get('n'), p.get('m')],
            'groups':[x for part in p.get('parts', []) for x in part[:2]], 'venn':[p.get('N'), p.get('a'), p.get('b'), p.get('ab')], 'draw2':[p.get('r'), p.get('b')]}.get(kind, [])
    if kind == 'indep': return all(str(x).lstrip('0') in ' '.join(dec) or str(x) in q for x in (p['pa'], p['pb']))
    if kind in ('word', 'together', 'never', 'noTwo', 'rank'): return p['w'] in q
    if kind == 'space': return all(x in q for x in ([] if not p.get('b') else [])) and True
    return all(x is None or x in nums for x in need)
def bold(h):
    b = re.findall(r'<b>(.*?)</b>', h)
    if not b: return None
    t = _html.unescape(re.sub(r'<[^>]+>', '', b[-1])).replace('−', '-').replace(',', '')
    if '=' in t: t = t.split('=')[-1]
    m = re.search(r'-?\d*\.?\d+(?:/\d+)?!?', t)
    if not m: return None
    s = m.group(0)
    if s.endswith('!'): return fa(int(s[:-1]))
    return Fr(s) if '/' in s else float(s)
def nfind(f, lo=0, hi=60): return next(n for n in range(lo, hi) if f(n))
def cnt_numbers_k(digits, k, rep, cond): return numbers(digits, k, rep, cond)
EXPX = {
 'ct':{'3-digit numbers from 0, 1, 3, 5, 8 (no repeat)':numbers([0, 1, 3, 5, 8], 3, False), '3-digit numbers from 0, 1, 3, 5, 8 (repeats allowed)':numbers([0, 1, 3, 5, 8], 3, True),
   'Licence plates D _ _ + 4 digits, not 0000':26 * 26 * 10 ** 4 - 26 * 26, 'Numbers 100–999 with 7 in the units place':sum(1 for x in range(100, 1000) if x % 10 == 7),
   '4-digit numbers, all digits even, no repeat':numbers([0, 2, 4, 6, 8], 4, False), 'Signals with at least 4 of 5 flags':perm(5, 4) + perm(5, 5),
   '5-digit numbers from 0, 2, 3, 4, 5 divisible by 5':numbers([0, 2, 3, 4, 5], 5, False, lambda s: s[-1] in (0, 5)),
   'Numbers above 20,00,000 from 1, 3, 0, 3, 2, 3, 2':len({x for x in permutations('1303232') if int(''.join(x)) > 2000000}),
   '7! − 5!':fa(7) - fa(5), '13!/(2! 11!)':fa(13) // (fa(2) * fa(11)), '1/9! + 1/10! = x/11!':Fr(1, fa(9)) * fa(11) + Fr(1, fa(10)) * fa(11),
   '(n + 1)! = 20 (n − 1)!':nfind(lambda n: n >= 1 and fa(n + 1) == 20 * fa(n - 1)), 'LCM of 5!, 6! and 7!':lcm(fa(5), fa(6), fa(7)),
   'ⁿP₄ = 20 · ⁿP₂':nfind(lambda n: n >= 4 and perm(n, 4) == 20 * perm(n, 2)), '⁵Pᵣ = 2 · ⁶Pᵣ₋₁':nfind(lambda r: 1 <= r <= 5 and perm(5, r) == 2 * perm(6, r - 1)),
   'n · ¹⁹C₄ = ¹⁹P₄':perm(19, 4) // comb(19, 4), 'Invest in two entities of different types':3 * 5 + 5 * 2 + 3 * 2, 'Café meal combos':4 * 3 * 2, 'Product codes: 2 letters + 3 digits':26 ** 2 * 10 ** 3,
   'Delivery routes: via the hub or direct':3 * 4 + 2, 'T-shirt variants to stock':4 * 5 * 2, 'Locker PIN: 4 different digits':len(list(permutations(range(10), 4))),
   '3-digit even numbers from 1–6, repeats allowed':numbers([1, 2, 3, 4, 5, 6], 3, True, lambda s: s[-1] % 2 == 0), '4-digit numbers with all digits different':sum(1 for x in range(1000, 10000) if len(set(str(x))) == 4),
   'Answer sheets for 10 true/false questions':2 ** 10},
 'pm':{'4-digit numbers from 1–9, no repeat':perm(9, 4), 'Words from all letters of EQUATION':multinom('EQUATION'), 'SUNDAY: begin with S, not end with Y':solve('begin', {'w':'SUNDAY', 'L':'S', 'notEnd':'Y'}, ''),
   'FRAGILE: vowels together':word_count('FRAGILE', 'together'), 'FRAGILE: vowels never all together':word_count('FRAGILE', 'never'),
   'FRAGILE: vowels only in even places':sum(1 for x in permutations('FRAGILE') if all((i % 2 == 1) for i, ch in enumerate(x) if ch in VOWELS)),
   '6 brothers, 4 sisters: no two sisters together':comb(7, 4) * fa(6) * fa(4) if sum(1 for c in combinations(range(10), 4) if all(b - a > 1 for a, b in zip(c, c[1:]))) == comb(7, 4) else -1,
   'LAUGHTER: no two vowels together':word_count('LAUGHTER', 'noTwo'), 'Arrangements of MATHEMATICS':multinom('MATHEMATICS'), 'Arrangements of ASSASSINATION':multinom('ASSASSINATION'),
   'ASSASSINATION: four S together':multinom('AAAIINNTO■'), 'Grid paths: 6 right, 5 up':comb(11, 5), 'Dictionary rank of GANIT':rank('GANIT'), '15 children on a merry-go-round':fa(14),
   'President, VP, secretary, treasurer from 10':perm(10, 4), '7 plus and 5 minus signs, no two minus together':sum(1 for c in combinations(range(12), 5) if all(b - a > 1 for a, b in zip(c, c[1:]))),
   'Window display: 5 of 8 products':perm(8, 5), 'Board meeting at a round table':fa(7),
   'Conference: 2 CEOs speak back to back':sum(1 for x in permutations('CDabcde') if abs(x.index('C') - x.index('D')) == 1),
   'Shelf: no two soap brands side by side':sum(1 for x in permutations('XYZabcde') if all(abs(x.index(u) - x.index(v)) > 1 for u, v in [('X', 'Y'), ('X', 'Z'), ('Y', 'Z')])),
   "Ad break: sponsor's ad first":sum(1 for x in permutations('Sabcd') if x[0] == 'S'), 'Arrangements of INDEPENDENCE':multinom('INDEPENDENCE'), 'Dictionary rank of SCHOOL':rank('SCHOOL')},
 'cb':{'Sub-committee of 3 from 8':comb(8, 3), 'Team of 11 with exactly 5 bowlers':comb(7, 5) * comb(10, 6), 'DAUGHTER: words with 2 vowels, 3 consonants':comb(3, 2) * comb(5, 3) * fa(5),
   'Committee of 5 with at least 1 man and 1 woman':sum(1 for c in combinations(range(11), 5) if 0 < sum(1 for x in c if x < 6) < 5),
   'Tour: 3 friends all go or none goes':comb(17, 9) + comb(17, 6), '4 cards all from the same suit':4 * comb(13, 4),
   'Attempt 8 of 12 with Q1 compulsory':sum(1 for c in combinations(range(12), 8) if 0 in c and sum(1 for x in c if x < 7) >= 3 and sum(1 for x in c if x >= 7) >= 3),
   'Lines through 9 points, 5 collinear':comb(9, 2) - comb(5, 2) + 1, 'Triangles from 9 points, 5 collinear':comb(9, 3) - comb(5, 3), 'Diagonals of a hexagon':solve('diag', {'n':6}, ''),
   'Polygon with twice as many diagonals as sides':nfind(lambda n: n > 3 and n * (n - 3) // 2 == 2 * n), 'Parallelograms from 4 × 5 parallel lines':comb(4, 2) * comb(5, 2),
   '5 friends, 3 dishes: only counts matter':solve('crep', {'n':3, 'r':5}, ''), '3 vouchers from 4 types':solve('crep', {'n':4, 'r':3}, ''),
   'ACCOUNTANCY: 4-letter permutations':len(set(permutations('ACCOUNTANCY', 4))), 'Divisors of 1,00,00,000':2 * sum(1 for d in range(1, 3163) if 10 ** 7 % d == 0),
   '8-character passwords with at least one digit':36 ** 8 - 26 ** 8,
   'XI: 5 batsmen, ≥ 3 bowlers, ≥ 2 all-rounders':comb(8, 5) * sum(comb(6, b) * comb(4, 6 - b) for b in range(3, 7) if 6 - b >= 2), 'ⁿC₄ = ⁿC₇':nfind(lambda n: n >= 7 and comb(n, 4) == comb(n, 7)),
   'Quality check: test 3 of 12 bulbs':comb(12, 3), 'Portfolio: 3 IT and 2 pharma stocks':comb(8, 3) * comb(6, 2), 'Audit committee: 2 auditors, 3 directors':comb(4, 2) * comb(7, 3),
   'Gift hampers: 6 sweets from 4 kinds':solve('crep', {'n':4, 'r':6}, ''), 'Branch network: a link for every pair':comb(10, 2), 'Diagonals of a 12-sided polygon':solve('diag', {'n':12}, ''),
   'Triangles from 10 points, 4 collinear':comb(10, 3) - comb(4, 3)},
 'sp':{'Ten cards 1–10: P(A′) for A = {2, 4, 6, 8}':Fr(3, 5), 'Two dice: sum prime or a multiple of 4':Fr(2, 3), 'Three dice: total at least 6':Fr(103, 108), 'A number 1–30 is prime':Fr(1, 3),
   'A card: neither a king nor a heart':Fr(9, 13), 'Three coins: at least one head':Fr(7, 8), 'Two children: both boys, given at least one boy':Fr(1, 3), 'Three coins: two heads given first is a tail':Fr(1, 4),
   'A die: even AND prime':Fr(1, 6), 'A black card is drawn: P(spade)':Fr(1, 2), 'A die: even, given a multiple of 3':Fr(1, 2), 'Two dice: the product is 12':Fr(1, 9), 'Two dice: sum 8, given a doublet':Fr(1, 6),
   'Fair-stall game: win on a sum of 10 or more':Fr(1, 6), 'Promotion: a face card wins a coupon':Fr(3, 13), 'Three customers: at least two buy':Fr(1, 2), 'Dice discount: a doublet gives a free item':Fr(1, 6)},
 'vn':{'40 students: cricket or football':Fr(34, 40), 'Dentist: cleaning and filling (both)':Fr('0.08'), 'Likes only Maths (70%, 40%, 25%)':Fr('0.45'), 'Clubs: neither Music nor Dance':Fr(30, 100),
   'Clubs: P(Music | Dance)':Fr(25, 40), 'Hospital: neither diabetes nor high BP':Fr(90, 200), 'Sports: exactly one sport':Fr('0.5'), 'Car buyers: bucket seats given alarm':Fr(20, 40),
   'Are C and F independent? P(C | F)':Fr('0.3') / Fr('0.5'), 'Market basket: neither tea nor coffee':Fr(500 - (220 + 180 - 70), 500), 'Bank: credit card, given a savings account':Fr('0.2') / Fr('0.6'),
   'Ad campaign: reached by TV or digital':Fr('0.45') + Fr('0.5') - Fr('0.2'), 'P(A ∪ B) = 0.7: exactly one':Fr('0.7') - (Fr('0.5') + Fr('0.4') - Fr('0.7')), 'Survey of 60: reads only magazine X':Fr(25 - 10, 60)},
 'tr':{'5 red, 4 yellow: both red (no replacement)':Fr(comb(5, 2), comb(9, 2)), '5 red, 4 blue, 3 green: both blue':Fr(comb(4, 2), comb(12, 2)), 'Two cards: both aces':Fr(comb(4, 2), comb(52, 2)),
   'Two cards: at least one spade':1 - Fr(comb(39, 2), comb(52, 2)), '2 of 2 boys and 5 girls: at least one boy':1 - Fr(comb(5, 2), comb(7, 2)), 'Two radars: at least one detects':1 - Fr('0.1') * Fr('0.15'),
   'No success in two trials (p = 0.35)':Fr('0.65') ** 2, 'Young drivers: accident and young':Fr('0.3') * Fr('0.4'), 'Quality sampling: both items defective':Fr(comb(3, 2), comb(10, 2)),
   'Feedback call: one regular and one new customer':Fr(6 * 4, comb(10, 2)), 'Two machines: at least one breaks down':1 - Fr('0.9') * Fr('0.95'), 'Loans: both banks approve':Fr('0.7') * Fr('0.6'),
   'With replacement: at least one red (4 red, 6 black)':1 - Fr(6, 10) ** 2, 'Independent A, B: P(neither)':Fr('0.6') * Fr('0.7')}}
exp = {'f1': 4920, 'f2': 78, 'f3': 121, 'f4': 4, 'f5': 5040, 'f6': 7, 'f7': 3, 'f8': 24, 'f9': 11, 'b1': 6759324, 'b2': 48, 'b3': 100, 'b4': 240, 'b5': 42, 'b6': 90, 'b7': 31, 'b8': 96, 'p1': 3024, 'p2': 40320, 'p3': 96, 'p4': 720, 'p5': 4320, 'p6': 144, 'p7': 604800, 'p8': 14400, 'p9': 4989600, 'p10': 10810800, 'p11': 151200, 'p12': 462, 'p13': 300, 'p14': 27, 'p15': 87178291200, 'p16': 5040, 'k1': 4410, 'k2': 455, 'k3': 36686, 'k4': 2860, 'k5': 265, 'k6': 27, 'k7': 74, 'k8': 9, 'k9': 7, 'k10': 60, 'k11': 21, 'k12': 20, 'k13': 3600, 'k14': 56, 'k15': 1422, 'k16': 56, 'k17': 64, 'k18': 2612282842880, 'k19': 9520, 'r1': 0.6, 'r2': 0.6666666666666666, 'r3': 0.9537037037037037, 'r4': 0.3333333333333333, 'r5': 0.6923076923076923, 'r6': 0.248868778280543, 'r7': 0.5238095238095238, 'r8': 0.3076923076923077, 'r9': 0.875, 'v1': 0.85, 'v2': 0.08, 'v3': 0.45, 'v4': 0.3, 'v5': 0.625, 'v6': 0.45, 'v7': 0.5, 'c1': 0.3333333333333333, 'c2': 0.25, 'c3': 0.5, 'c4': 0.4767441860465116, 'c5': 0.12, 'c6': 0.2777777777777778, 'c7': 0.09090909090909091, 'c8': 0.004524886877828055, 'c9': 0.4411764705882353, 'i1': 0.985, 'i2': 0.4225, 'i3': 0.16666666666666666, 'i4': 0.6}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto('file://' + _LABS + '/chapter-labs/Counting_Probability_Lab.html'); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250)
        pg.screenshot(path=f'shots8/{t}.png', full_page=True)
    # examples answers
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, e.ans]))')
    bad = {k:(round(ans[k],2), v) for k, v in exp.items() if abs(ans[k]-v) > max(1e-9, abs(v)*0.0002)}
    print('examples', len(ans), 'mismatches', bad)
    # type each correct answer and check feedback
    fails = []
    for k in exp:
        pg.fill(f'#in-{k}', str(round(ans[k], 6))); pg.click(f'[data-ex="{k}"] [data-exact="check"]')
        fb = pg.inner_text(f'[data-ex="{k}"] .fb')
        if not fb.startswith('✓'): fails.append((k, fb))
    print('check fails', fails)
    pg.click('[data-ex="p14"] [data-exact="all"]'); print('steps c1:', pg.inner_text('[data-ex="p14"] ol.steps')[:300])
    # generators
    for t in ['fpc','perm','comb','prob','venn','cond','indep']:
        for _ in range(6): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.steps.length, isFinite(e.ans)])')
    print('generated', len(gen), 'non-finite', [g for g in gen if not g[3]])
    # quiz + which
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10):
        pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz end:', pg.inner_text('#quiz')[:80])
    pg.click('#tabs [data-tab="which"]'); pg.wait_for_timeout(200)
    for i in range(18): pg.click('.wto >> nth=0'); pg.click('#wtNext')
    print('which end:', pg.inner_text('#wt')[:60])
    print('progress:', pg.inner_text('#prog'))
    # mobile
    m = b.new_page(viewport={'width':390,'height':800}); m.goto('file://' + _LABS + '/chapter-labs/Counting_Probability_Lab.html')
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="space"]'); m.screenshot(path='shots8/m_space.png', full_page=True)
    # ================= upgrade 2026-12-06: scenes + example dropdowns + commerce cards =================
    xb_bad, xb_gen_bad, scene_bad, ui_bad, biz_bad, play_bad = [], [], [], [], [], []
    tagcount = {}
    for tab, ids in XB_TABS.items():
        pg.click(f'#tabs [data-tab="{tab}"]'); pg.wait_for_timeout(200)
        nb = pg.evaluate("document.querySelectorAll('#main .bizcard').length")
        if nb < 2: biz_bad.append((tab, nb))
        for xid in ids:
            for _ in range(10): pg.click(f'[data-xb="{xid}"] [data-xb-gen]'); pg.wait_for_timeout(20)
            items = pg.evaluate(f'''() => {{ const el = document.querySelector('[data-xb="{xid}"]'), id = "{xid}", out = [];
                for (let i = 0; i < xbItems(id).length; i++) {{ XB[id]._i = i; xbShow(el); PLAY[id].on = false; PLAY[id].frame(1); const it = xbItems(id)[i];
                  out.push({{t:it.t, tag:it.tag, kind:it.kind, p:it.p, ans:it.ans, q:it.q, last:it.steps[it.steps.length - 1], nsteps:it.steps.length,
                            scene:SC8[id].val, eq:!(it.s && it.s.eq === false), hasS:!!it.s, shown:el.querySelector('.xb-q').textContent.length > 10}}); }}
                XB[id]._i = 0; xbShow(el); return out; }}''')
            fixed = [it for it in items if it['tag'] != 'New']; gen = [it for it in items if it['tag'] == 'New']
            for it in fixed: tagcount[(xid, it['tag'])] = tagcount.get((xid, it['tag']), 0) + 1
            if len(fixed) < 10: xb_bad.append((xid, 'only %d fixed items' % len(fixed)))
            if len(gen) < 50: xb_bad.append((xid, 'only %d generated' % len(gen)))
            titles = [it['t'] for it in fixed]
            for t in set(titles):
                if titles.count(t) > 1: xb_bad.append((xid, 'duplicate title', t))
            for it in fixed:
                if it['t'] not in EXPX[xid]: xb_bad.append((xid, 'no expected value for', it['t'])); continue
                e = EXPX[xid][it['t']]; s = solve(it['kind'], it['p'], it['q'])
                if it['ans'] is None or not close(it['ans'], e, 1e-9): xb_bad.append((xid, it['t'], 'ans', it['ans'], float(e)))
                if s is not None and not close(s, e, 1e-9): xb_bad.append((xid, it['t'], 'solver', float(s), float(e)))
                bv = bold(it['last'])
                if bv is None or not close(bv, e, 6e-4): xb_bad.append((xid, it['t'], 'bold', it['last'][-60:], float(e)))
            for it in gen:
                s = solve(it['kind'], it['p'], it['q'])
                if s is None or it['ans'] is None or not close(it['ans'], s, 1e-9): xb_gen_bad.append((xid, it['kind'], it['q'][:80], it['ans'], s)); continue
                bv = bold(it['last'])
                if bv is None or not close(bv, s, 6e-4): xb_gen_bad.append((xid, 'bold', it['last'][-60:], float(s)))
                if not inq(it['kind'], it['p'], it['q']): xb_gen_bad.append((xid, 'numbers not in question', it['kind'], it['p'], it['q'][:90]))
            for it in items:
                if not it['hasS'] or not it['shown'] or it['nsteps'] < 2: scene_bad.append((xid, it['t'], 'no scene/question/steps'))
                elif it['eq'] and (it['scene'] is None or not close(it['scene'], it['ans'], 1e-9)): scene_bad.append((xid, it['t'], 'scene', it['scene'], it['ans']))
            # UI: choose via the select, reveal one step, show all, hide
            pg.select_option(f'[data-xb="{xid}"] select', '1'); pg.wait_for_timeout(60)
            pg.click(f'[data-xb="{xid}"] [data-xb-step]')
            if pg.inner_text(f'[data-xb="{xid}"] .xb-n').split(' ')[0] != '1': ui_bad.append((xid, 'reveal next step'))
            pg.click(f'[data-xb="{xid}"] [data-xb-all]'); n = pg.inner_text(f'[data-xb="{xid}"] .xb-n').split(' ')
            if n[0] != n[2]: ui_bad.append((xid, 'show full solution', n))
            pg.click(f'[data-xb="{xid}"] [data-xb-mv="1"]'); pg.wait_for_timeout(40)
            if pg.evaluate(f'XB["{xid}"]._i') != 2: ui_bad.append((xid, 'next arrow'))
            # player: play advances, scrub 0 / 0.5 / 1 without errors
            ne = len(errs)
            pg.evaluate(f'PLAY["{xid}"].t = 0'); pg.click(f'[data-play="{xid}"]'); pg.wait_for_timeout(700)
            t1 = pg.evaluate(f'PLAY["{xid}"].t')
            if not (0 < t1 <= 1): play_bad.append((xid, 'play did not advance', t1))
            for v in ['0', '500', '1000']:
                pg.evaluate(f'''(() => {{ const r = document.querySelector('[data-scrub="{xid}"]'); r.value = "{v}"; r.dispatchEvent(new Event('input')); }})()''')
                if abs(pg.evaluate(f'PLAY["{xid}"].t') - int(v) / 1000) > 1e-9: play_bad.append((xid, 'scrub', v))
            pg.evaluate(f'PLAY["{xid}"].on = false; PLAY["{xid}"].t = 0'); pg.click(f'[data-play="{xid}"]'); pg.wait_for_timeout(7000)
            if pg.evaluate(f'PLAY["{xid}"].t') < 1: play_bad.append((xid, 'did not reach t = 1'))
            if len(errs) > ne: play_bad.append((xid, 'errors while playing', errs[ne:]))
        pg.screenshot(path=f'shots8/{tab}_upgraded.png', full_page=True)
    print('xbox fixed items by tag', {f'{k[0]}:{k[1]}': v for k, v in sorted(tagcount.items())})
    print('xbox mismatches', xb_bad)
    print('generated mismatches', xb_gen_bad[:12], len(xb_gen_bad))
    print('scene mismatches', scene_bad)
    print('xbox ui fails', ui_bad)
    print('player fails', play_bad)
    print('bizcard fails', biz_bad)
    # 390 px: every tab, every example loaded
    m2 = b.new_page(viewport={'width':390,'height':800}); m2.on('pageerror', lambda e: errs.append(str(e))); m2.goto('file://' + _LABS + '/chapter-labs/Counting_Probability_Lab.html')
    mob = []
    for tab in XB_TABS:
        m2.click(f'#tabs [data-tab="{tab}"]'); m2.wait_for_timeout(150)
        w = m2.evaluate('''() => { let worst = 0; for (const el of $$('[data-xb]')) { const id = el.dataset.xb, n = xbItems(id).length;
            for (let i = 0; i < n; i++) { XB[id]._i = i; xbShow(el); PLAY[id].on = false; PLAY[id].frame(1); worst = Math.max(worst, document.documentElement.scrollWidth - innerWidth); }
            XB[id]._i = 0; xbShow(el); } return worst; }''')
        if w > 2: mob.append((tab, w))
        m2.screenshot(path=f'shots8/m_{tab}_upgraded.png', full_page=True)
    print('mobile overflow (examples)', mob)
    print('ERRORS', errs)
