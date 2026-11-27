import sys, itertools
sys.path.insert(0, '/tmp/claude-0/-home-claude/385d873e-0034-523c-b9dc-6b09f673aca8/scratchpad')
import svgh
from svgh import fig, venn2, venn3, numline, FONT, ROSE, BLUE
svgh._id = itertools.count(400)
OUT = '/home/claude/am/frag/'

HEAD = lambda sub: f'''<section class="chap t2">
<div class="chead"><div><div class="cnum">Chapter 4 · Unit II Algebra</div><h2>Sets</h2>
<div class="sub">{sub}</div></div><div class="cmeta">Unit II · 18 marks</div></div>
'''
SUB = 'set · roster &amp; set-builder · types · subsets · power set · universal set · intervals · Venn diagrams · operations · laws · counting problems'

ab = {1: 'a', 3: 'b'}
def nl(seg, t=(1, 3)):
    return numline(0, 4, seg=seg, ticks=[x for x in t], labels=ab, w=150, h=40)

interval_rows = [
    ('Closed', '[a, b]', '{x : x ∈ R, a ≤ x ≤ b}', nl((1, 3, True, True))),
    ('Semi-open (closed at a)', '[a, b)', '{x : x ∈ R, a ≤ x &lt; b}', nl((1, 3, True, False))),
    ('Semi-open (closed at b)', '(a, b]', '{x : x ∈ R, a &lt; x ≤ b}', nl((1, 3, False, True))),
    ('Open', '(a, b)', '{x : x ∈ R, a &lt; x &lt; b}', nl((1, 3, False, False))),
    ('Infinite', '(a, ∞)', '{x : x ∈ R, x &gt; a}', nl((1, None, False, False), (1,))),
    ('Infinite', '(−∞, b)', '{x : x ∈ R, x &lt; b}', nl((None, 3, False, False), (3,))),
    ('Infinite', '[a, ∞)', '{x : x ∈ R, x ≥ a}', nl((1, None, True, False), (1,))),
    ('Infinite', '(−∞, b]', '{x : x ∈ R, x ≤ b}', nl((None, 3, False, True), (3,))),
    ('Whole line', '(−∞, ∞)', 'R (all real numbers)', nl((None, None, False, False), ())),
]
itab = '<table><tr><th>#</th><th>Type</th><th>Interval</th><th>Set-builder description</th><th>On the number line</th></tr>' + ''.join(
    f'<tr><td>{i+1}</td><td>{a}</td><td><span class="f"><b>{b}</b></span></td><td><span class="f">{c}</span></td><td style="padding:0">{d}</td></tr>' for i, (a, b, c, d) in enumerate(interval_rows)) + '</table>'

V = {}
V['union'] = fig(venn2('union'), 'A ∪ B (shaded)')
V['inter'] = fig(venn2('inter'), 'A ∩ B')
V['AmB'] = fig(venn2('AmB'), 'A − B')
V['BmA'] = fig(venn2('BmA'), 'B − A')
V['compA'] = fig(venn2('A', la='A', lb='', disjoint=False) if False else venn2('compA'), 'A′ (complement of A)')
V['compU'] = fig(venn2('compU'), '(A ∪ B)′ = A′ ∩ B′')
V['compI'] = fig(venn2('compI'), '(A ∩ B)′ = A′ ∪ B′')
V['sym'] = fig(venn2('sym'), '(A − B) ∪ (B − A)')
V['disj'] = fig(venn2('none', disjoint=True, inA=('1', '2'), inB=('3', '5'), out='4'), 'Fig 1.2: A, B disjoint')
V['sub'] = fig(venn2('none', subset=True, la='A', lb='B', inA=('3',), inAB=('1 2',), out='4 · 5'), 'Fig 1.3: B ⊂ A ⊂ U')

def fig11():
    s = f'<svg width="150" height="96" viewBox="0 0 150 96" {FONT}><rect x="1" y="1" width="148" height="94" fill="#fff" stroke="#888"/>'
    s += f'<circle cx="62" cy="48" r="26" fill="#fda4af" fill-opacity=".5" stroke="{ROSE}" stroke-width="1.6"/>'
    s += f'<text x="40" y="30" font-size="11" font-weight="700" fill="{ROSE}">A</text><text x="143" y="12" font-size="10" text-anchor="end" fill="#444">U</text>'
    s += '<text x="62" y="46" font-size="9.5" text-anchor="middle">2</text><text x="62" y="60" font-size="9.5" text-anchor="middle">4</text>'
    s += '<text x="112" y="30" font-size="9.5">1</text><text x="118" y="56" font-size="9.5">3</text><text x="106" y="80" font-size="9.5">5</text></svg>'
    return fig(s, 'Fig 1.1: A ⊂ U')
V['f11'] = fig11()

def job():
    s = f'<svg width="220" height="140" viewBox="0 0 220 140" {FONT}>'
    for (x, y), c in (((85, 48), ROSE), ((63, 86), BLUE), ((107, 86), '#059669')):
        s += f'<circle cx="{x}" cy="{y}" r="36" fill="{c}" fill-opacity=".12" stroke="{c}" stroke-width="1.6"/>'
    s += '<path d="M85,74 m-6,0 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0" fill="#e11d48"/>'
    s += f'<text x="85" y="36" font-size="9" text-anchor="middle">What you love</text>'
    s += '<text x="52" y="94" font-size="9" text-anchor="middle">Pays well</text><text x="120" y="94" font-size="9" text-anchor="middle">Good at</text>'
    s += '<line x1="92" y1="72" x2="150" y2="26" stroke="#333"/><text x="152" y="24" font-size="9.5" font-weight="700" fill="#e11d48">Ideal job</text></svg>'
    return fig(s, 'Choosing an ideal job: the region common to all three')
V['job'] = job()

V['tea'] = fig(venn2('none', la='T', lb='C', inA=('a=5',), inAB=('b=7',), inB=('c=8',)), 'Tea/coffee: n(U) = 20')
V['hin'] = fig(venn2('none', la='H', lb='E', inA=('230',), inAB=('70',), inB=('x',)), 'x = 400 − 300 = 100')
V['news'] = fig(venn3(('H', 'T', 'I'), {'a': '8', 'b': '10', 'c': '12', 'ab': '8', 'ac': '6', 'bc': '5', 'abc': '3'}, none_txt='none = 8'), 'Newspapers: region values')
V['covid'] = fig(venn3(('S', 'M', 'W'), {'a': 'a=4', 'b': 'g=4', 'c': 'c=5', 'ab': 'd=6', 'ac': 'b=1', 'bc': 'f=2', 'abc': 'e=3'}), 'S = social distancing, M = mask, W = washing hands')
V['reg3'] = fig(venn3(('A', 'B', 'C'), {'a': 'a', 'b': 'b', 'c': 'c', 'ab': 'p', 'ac': 'q', 'bc': 'r', 'abc': 's'}, none_txt='outside: none'), '7 regions of a 3-set Venn diagram')
V['reg2'] = fig(venn2('none', inA=('A−B',), inAB=('A∩B',), inB=('B−A',), out='(A∪B)′ = A′∩B′'), '4 regions of a 2-set Venn diagram')

detail = HEAD(SUB) + '''
<div class="card"><h3>Learning outcomes &amp; why sets matter</h3>
<ul><li>Define a set, distinguish types of sets, perform operations, interpret and create Venn diagrams, apply sets to statistics, probability, survey analysis and market research.</li>
<li>Set theory was developed by German mathematician <b>Georg Cantor (1845–1918)</b> (while working on problems on trigonometric series).</li>
<li><b>Real life:</b> network security (sets of malicious IPs compared with current activity) · drug-interaction checks (intersection of a patient's medicines with contraindications) · genomics (set differences of genes in healthy vs diseased tissue) · emergency planning (unions reveal coverage gaps, intersections reveal best locations) · supply chains (sets of customer locations and demand).</li></ul></div>

<h3 class="sh">4.1 What is a Set?</h3>
<div class="def"><div class="dt">Definition 1 — Set</div>A <b>set</b> is a <b>well-defined</b> collection of <b>distinct</b> objects (numbers, functions, …).<br>
<b>Well-defined</b>: there is a definite rule to decide whether a given object belongs to it or not. <b>Distinct</b>: all objects are different (no repetition).</div>
<ul><li>"Students of your class whose names begin with S" — <b>a set</b> (clear rule). "Intelligent students of your class" — <b>not a set</b> (intelligent is relative).</li>
<li>Objects of a set are its <b>members / elements</b>. Sets are denoted by capital letters A, B, C, X, Y …</li></ul>
<div class="ex"><div class="q">(Ex 1) Which is not a set? (i) boys of your class (ii) monuments in Delhi built by Akbar (iii) rivers in Delhi and U.P. (iv) most talented singers of India (v) measures of central tendency of a data (vi) solutions of x<sup>2</sup> − 6x + 8 = 0.</div><div class="sol">"Most talented" depends on opinion ⇒ not well-defined. The others can be listed, e.g. (vi) = {2, 4}. <span class="ans">(iv) is not a set</span></div></div>

<h3 class="sh">4.2 Representation of Sets</h3>
<div class="two">
<div class="def"><div class="dt">1. Roster (Tabular) form</div>List all elements, separated by commas, inside curly braces { }.<br>V = {a, e, i, o, u}; even natural numbers &lt; 10: A = {2, 4, 6, 8}; letters of NUMBERS: {N, U, M, B, E, R, S}.
<ul><li><span class="f">a ∈ V</span>: "a belongs to V" (∈ = epsilon); <span class="f">b ∉ V</span>: "b does not belong to V".</li>
<li>Elements are <b>not repeated</b>: letters of FOLLOW = {F, O, L, W} (= letters of WOLF).</li>
<li><b>Order does not matter</b>: {A, B, L, E} = {B, E, A, L}.</li></ul></div>
<div class="def"><div class="dt">2. Set-builder form</div>Describe the set by a <b>characterising property</b> of its elements:<br>
<span class="f">A = {x : x is a natural number and x &lt; 6}</span> = {1, 2, 3, 4, 5}<br>read "the set of all x <b>such that</b> x is a natural number and x is less than 6". ( ":" or "|" = such that )
<div class="lbl">Standard sets</div>
<table style="font-size:.92em"><tr><td><b>N</b> natural numbers</td><td><b>Z</b> integers</td></tr><tr><td><b>W</b> whole numbers</td><td><b>Q</b> rational numbers</td></tr><tr><td><b>R</b> real numbers</td><td><b>Z<sup>+</sup></b> positive integers</td></tr><tr><td><b>Q<sup>+</sup></b> positive rationals</td><td><b>R<sup>+</sup></b> positive reals</td></tr></table></div>
</div>
<div class="two">
<div class="ex"><div class="q">(Ex 2) Roster form: (i) letters of MATHEMATICS (ii) letters of STATISTICS (iii) two-digit numbers whose digits have product 12 (iv) solutions of x<sup>2</sup> − 4 = 0.</div><div class="sol">(i) {M, A, T, H, E, I, C, S} (ii) {S, T, A, I, C}<br>(iii) 2×6, 3×4, 4×3, 6×2 ⇒ {26, 34, 43, 62} (iv) {−2, 2}</div></div>
<div class="ex"><div class="q">(Ex 3) Set-builder form: (i) {1, 4, 9, 16} (ii) {2, 3, 5, 7, 11} (iii) {−2, 0, 2}</div><div class="sol">(i) {x : x = n<sup>2</sup>, n = 1, 2, 3, 4}<br>(ii) {x : x is a prime number less than 12}<br>(iii) {x : x is a solution of x<sup>3</sup> − 4x = 0} (x(x−2)(x+2) = 0)</div></div>
</div>
<div class="two">
<div class="ex"><div class="q">Set-builder form: {4, 8, 12, 16, 20}; {b, c, d, …, z}; {−1, 1}; {41, 43, 47}; {1, ½, ⅓, ¼, …}; {1, ¼, 1/9, 1/16, …}.</div><div class="sol">{x : x = 4n, n = 1, …, 5}; {x : x is a consonant}; {x : x<sup>2</sup> − 1 = 0}; {x : x is a prime between 40 and 50}; {x : x = 1/n, n ∈ N}; {x : x = 1/n<sup>2</sup>, n ∈ N}</div></div>
<div class="ex"><div class="q">Roster form: {x : x is an integer, −4 &lt; x ≤ 6}; {x : x is a two-digit number with digit sum 6}; letters of ARITHMETIC.</div><div class="sol">{−3, −2, −1, 0, 1, 2, 3, 4, 5, 6}; {15, 24, 33, 42, 51, 60}; {A, R, I, T, H, M, E, C}</div></div>
</div>
<div class="tip"><h4>💡 Exam tip</h4>For "match roster with set-builder" questions, test the smallest and largest elements. E.g. {0, 3, 8, 15} ↔ {x : x = n<sup>2</sup> − 1, n ∈ N, n ≤ 4}; {1} ↔ smallest natural number; {1, 2, 3, 6, 12} ↔ factors of 12; {2, 3, 5} ↔ primes &lt; 7; {Tuesday, Thursday} ↔ days beginning with T.</div>

<h3 class="sh">4.3 Types of Sets</h3>
<table><tr><th style="width:17%">Type</th><th>Definition</th><th>Examples</th></tr>
<tr><td><b>Singleton</b></td><td>exactly <b>one</b> element</td><td>{x : x is an even prime} = {2}; {x : 1 &lt; x &lt; 3, x ∈ N} = {2}; days starting with M = {Monday}</td></tr>
<tr><td><b>Empty / null / void</b> (∅ or { })</td><td><b>no</b> element; <span class="f">n(∅) = 0</span></td><td>even primes &gt; 2; months starting with B; real solutions of x<sup>2</sup> + 2 = 0; {x ∈ Z : −1 &lt; x &lt; 0}</td></tr>
<tr><td><b>Finite</b></td><td>empty, or elements can be counted 1 to n for some positive integer n</td><td>primes &lt; 50 (15 elements); months beginning with J = {January, June, July}</td></tr>
<tr><td><b>Infinite</b></td><td>not finite (elements cannot be counted out)</td><td>N; even naturals; R; lines parallel to a given line; {x : 0 &lt; x &lt; 1, x ∈ R}</td></tr>
<tr><td><b>Equal sets</b> A = B</td><td>exactly the same elements (order / repetition irrelevant)</td><td>letters of FOLLOW = letters of WOLF; {−2, 3} = solutions of x<sup>2</sup> − x − 6 = 0</td></tr>
<tr><td><b>Equivalent sets</b></td><td>same number of elements, n(A) = n(B)</td><td>{1, 2, 3} and {a, b, c}; A × B and B × A</td></tr></table>
<div class="def"><div class="dt">Cardinal number</div>The number of distinct elements of a finite set A is its <b>cardinal number (order)</b>, written <span class="f">n(A)</span>. Y = {x ∈ Z : −1 ≤ x ≤ 4} = {−1, 0, 1, 2, 3, 4} ⇒ n(Y) = 6. Infinite sets like R cannot be written in roster form.</div>
<div class="two">
<div class="ex"><div class="q">(Ex 6) Finite or infinite? (i) {x ∈ Z : (x+1)(x+2) = 0} (ii) {x ∈ N : x<sup>2</sup> − 1 = 3} (iii) odd naturals (iv) {x ∈ Z : −1 &lt; x &lt; 0} (v) integers &lt; 0 (vi) {x : cos<sup>2</sup>x + sin<sup>2</sup>x = 1}</div><div class="sol">(i) {−1, −2} finite (ii) {2} finite (x = −2 ∉ N) (iii) infinite (iv) ∅ — <b>finite</b> (v) {…, −3, −2, −1} infinite (vi) identity true for all real x ⇒ infinite</div></div>
<div class="ex"><div class="q">Empty or singleton? (i) even primes (ii) {x ∈ N : −1 &lt; x &lt; 1} (iii) {x ∈ Z : −1 &lt; x &lt; 1} (iv) vowels in 'EYE' (v) {x ∈ N : x + 10 = 0}</div><div class="sol">(i) {2} singleton (ii) ∅ (0 ∉ N) (iii) {0} singleton (iv) {E} singleton (v) x = −10 ∉ N ⇒ ∅. Also {x ∈ N : x &lt; 100} is finite with n = 99.</div></div>
</div>
<div class="trap"><h4>🪤 Common mistakes</h4><ul><li><span class="f">{0}</span> is a <b>singleton</b> (has element 0); <span class="f">∅ = { }</span> has nothing; <span class="f">{∅}</span> is a singleton too. Never write {∅} for the empty set.</li>
<li>The empty set is <b>finite</b> (n = 0).</li><li>Check the domain: x<sup>2</sup> = 4 over N gives {2}, over Z gives {−2, 2}.</li>
<li>{1, 4, 9} ≠ {x : x = n<sup>2</sup>, n ∈ N, n &lt; 5} = {1, 4, 9, 16}.</li></ul></div>

<h3 class="sh">4.4 Subsets, Power Set, Universal Set</h3>
<div class="def"><div class="dt">Definition 5 — Subset</div>If every element of A is also an element of B, A is a <b>subset</b> of B: <span class="f">A ⊂ B if a ∈ A ⇒ a ∈ B</span>. If not, <span class="f">A ⊄ B</span>. (E.g. commerce students ⊂ all students of your school.)</div>
<ul><li>∅ is a subset of <b>every</b> set; every set is a subset of <b>itself</b>.</li>
<li><span class="f">A ⊆ B</span>: A ⊂ B or A = B. A <b>proper subset</b> has fewer elements than B (A ⊂ B, A ≠ B).</li>
<li><b>Equality:</b> <span class="f">A = B ⇔ A ⊆ B and B ⊆ A</span>.</li>
<li>Superset: if A ⊂ B, B is a superset of A. <span class="f">N ⊂ W ⊂ Z ⊂ Q ⊂ R</span>.</li></ul>
<div class="two">
<div class="ex"><div class="q">(Ex 7) ∅; A = {1, 2, 3}; B = {1, 4, 5}; C = {1, 2, 3, 4, 5}; D = {x ∈ N : x &lt; 4}. Insert ⊆, ⊄ or =: ∅ _ B; A _ B; B _ C; A _ D.</div><div class="sol">∅ ⊆ B (∅ ⊂ every set); A ⊄ B (2 ∈ A, 2 ∉ B); B ⊆ C; <span class="ans">A = D = {1, 2, 3}</span></div></div>
<div class="ex"><div class="q">(Ex 8) A = {1, 2, 3, {4}, 5}. Which are incorrect? 1 ∈ A; {1, 2} ⊆ A; {1, 2, 4} ⊆ A; {4} ∈ A; ∅ ⊆ A; {4} ⊆ A.</div><div class="sol">4 itself is <b>not</b> an element (only {4} is). So {1, 2, 4} ⊄ A ✗ and {4} ⊄ A ✗ (correct: {{4}} ⊆ A). <span class="ans">3rd and 6th are incorrect</span>; the rest are correct.</div></div>
</div>
<div class="ex"><div class="q">A = {1, 2, {3, 4}, 5}. Put ⊂, ⊄, ∈, ∉: {3, 4} _ A; {1} _ A; {3} _ A; {{3, 4}} _ A; {1, 3} _ A; {1, 5} _ A; ∅ _ A.</div><div class="sol">{3, 4} <b>∈</b> A; {1} ⊂ A; {3} ∉ A (and ⊄ A); {{3, 4}} ⊂ A; {1, 3} ⊄ A (3 ∉ A); {1, 5} ⊂ A; ∅ ⊂ A.</div></div>
<div class="memo"><h4>🧠 ∈ vs ⊂</h4><span class="big">∈ : element → set · ⊂ : set → set</span><br>Remove the outer braces of the left side: if what is left is listed <i>as it is</i> in A, use ∈; if each item inside is an element of A, use ⊂.</div>
<h4 class="ssh">Power set</h4>
<div class="def"><div class="dt">Definition 6 — Power set</div>The set of <b>all subsets</b> of A, written <span class="f">P(A)</span>. For A = {1, 2, 3}: <span class="f">P(A) = {∅, {1}, {2}, {3}, {1, 2}, {2, 3}, {1, 3}, {1, 2, 3}}</span>, n(P(A)) = 2<sup>3</sup> = 8.</div>
<div class="fbig">n(A) = n ⇒ number of subsets = n(P(A)) = 2<sup>n</sup> · number of proper subsets = 2<sup>n</sup> − 1</div>
<div class="three">
<div class="ex"><div class="q">A = ∅. n(P(A))? P(P(A))?</div><div class="sol">P(∅) = {∅} ⇒ 2<sup>0</sup> = <b>1</b> element. P(P(∅)) = {∅, {∅}} ⇒ <span class="ans">2 elements</span></div></div>
<div class="ex"><div class="q">Subsets of {a, b, c, d}? A set with 5 elements: subsets, proper subsets?</div><div class="sol">2<sup>4</sup> = <span class="ans">16</span>; 2<sup>5</sup> = <span class="ans">32; 31</span></div></div>
<div class="ex"><div class="q">Two sets have m and n elements; first has 56 more subsets than second. m, n?</div><div class="sol">2<sup>m</sup> − 2<sup>n</sup> = 56 = 64 − 8 = 2<sup>6</sup> − 2<sup>3</sup> <span class="ans">m = 6, n = 3</span></div></div>
</div>
<div class="def"><div class="dt">Universal set U</div>The set containing <b>all objects in a given context</b>; it is the superset of all sets under consideration. For A = even naturals and B = odd naturals, U may be N (or W, Z, R). Every natural number is an integer, every integer is p/q (q ≠ 0) ⇒ rational, every rational is real: <span class="f">N ⊆ Z ⊆ Q ⊆ R</span>.</div>

<h3 class="sh">4.5 Intervals as Subsets of R</h3>
<p>Solutions of x<sup>2</sup> − 5x + 6 = 0: A = {2, 3} — two points. Integers from −3 to 2: {−3, −2, −1, 0, 1, 2} — six points. But <b>all real numbers</b> from −3 to 2 cannot be listed (between any two reals lie infinitely many), so we use <b>intervals</b>.</p>
<div class="two">@@NL1@@@@NL2@@</div>
<div class="def"><div class="dt">Interval</div>An interval is the set of real numbers between a given pair of real numbers a &lt; b, <b>including or excluding</b> one or both end points — a segment of the real line. <b>[ ]</b> = end point included (solid dot ●), <b>( )</b> or <b>] [</b> = end point excluded (open dot ○). <b>Length</b> of (a, b), [a, b), (a, b], [a, b] is <span class="f">b − a</span>.</div>
<div class="two">@@NL3@@@@NL4@@</div><div class="two">@@NL5@@@@NL6@@</div>
<div style="text-align:center;font-size:.85em;color:#5b6075;margin-top:-2px">Examples 9–12 on the real line from −3 to 2</div>
<h4 class="ssh">Table 4.1 — Summary of intervals</h4>
@@ITAB@@
<div class="two">
<div class="ex"><div class="q">Lengths of (2, 7) and [−3, 4).</div><div class="sol">7 − 2 = <span class="ans">5</span>; 4 − (−3) = <span class="ans">7</span></div></div>
<div class="ex"><div class="q">On the real axis A = [0, 3], B = [2, 6). A ∪ B = ? A ∩ B = ?</div><div class="sol">Union runs from 0 (included) to 6 (excluded): <span class="ans">[0, 6)</span>; overlap: <span class="ans">[2, 3]</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">Write in set-builder form: (1, 3); [−1, 3]; (−4, 0]; [−1, 1); [0, ∞).</div><div class="sol">{x ∈ R : 1 &lt; x &lt; 3}; {x ∈ R : −1 ≤ x ≤ 3}; {x ∈ R : −4 &lt; x ≤ 0}; {x ∈ R : −1 ≤ x &lt; 1}; {x ∈ R : x ≥ 0}</div></div>
<div class="ex"><div class="q">Write as intervals: {x ∈ R : −3 &lt; x ≤ 4}; {x ∈ R : −5 &lt; x &lt; 0}; {x ∈ R : 4 ≤ x ≤ 9}.</div><div class="sol"><span class="ans">(−3, 4]; (−5, 0); [4, 9]</span></div></div>
</div>
<div class="trap"><h4>🪤 Common mistakes</h4><ul><li>∞ is never included: write <b>[a, ∞)</b>, never [a, ∞].</li><li>(a, b) as an interval ≠ ordered pair (a, b) ≠ set {a, b} — read the context.</li><li>A single point like {2} has length 0; an interval with a = b is not used.</li></ul></div>

<h3 class="sh">4.6 Venn Diagrams</h3>
<p>Pictorial representation of relationships between sets (after English logician <b>John Venn</b>). The <b>universal set U is a rectangle</b>; its subsets are <b>circles/ellipses</b> inside it.</p>
<div class="three">@@F11@@@@DISJ@@@@SUB@@</div>
<p style="font-size:.92em">Fig 1.1: U = {1, 2, 3, 4, 5}, A = {2, 4} ⊂ U. Fig 1.2: A = {1, 2}, B = {3, 5}: no common element (disjoint). Fig 1.3: A = {1, 2, 3}, B = {1, 2} ⇒ B ⊆ A.</p>
<div class="two">@@JOB@@<div class="card"><h3>Venn diagrams in decisions</h3>Choosing an ideal job: list the criteria — what you <b>love</b>, what <b>pays well</b>, what you are <b>good at</b>. The job in the <b>intersection of all three</b> circles is the dream job. Listing criteria as sets makes the decision easier.</div></div>

<h3 class="sh">4.7 Operations on Sets (Table 4.2)</h3>
<table><tr><th>Operation</th><th>Symbol / read as</th><th>Definition</th><th>Book example</th></tr>
<tr><td><b>Union</b></td><td>A ∪ B, "A union B"</td><td>{x : x ∈ A <b>or</b> x ∈ B} — elements in A or B or both, taken once</td><td>{2, 4, 6, 8, 10} ∪ {3, 6, 9, 12} = {2, 3, 4, 6, 8, 9, 10, 12}</td></tr>
<tr><td><b>Intersection</b></td><td>A ∩ B</td><td>{x : x ∈ A <b>and</b> x ∈ B} — common elements</td><td>{1, …, 6} ∩ {2, 4, 6, 7, 8} = {2, 4, 6}</td></tr>
<tr><td><b>Difference</b></td><td>A − B, "A minus B"</td><td>{x : x ∈ A and x ∉ B} (order matters)</td><td>A = {1, …, 6}, B = {2, 4, 6, 8}: A − B = {1, 3, 5}, B − A = {8}</td></tr>
<tr><td><b>Complement</b></td><td>A′, "complement of A"</td><td>{x : x ∈ U and x ∉ A} = U − A</td><td>U = {1, …, 10}, A = {1, 3, 5, 7, 9}: A′ = {2, 4, 6, 8, 10}</td></tr></table>
<div class="def"><div class="dt">Disjoint sets</div>If <span class="f">A ∩ B = ∅</span> (no common element), A and B are <b>disjoint</b>. E.g. {2, 4, 6, 8} ∩ {1, 3, 5, 7} = ∅. A − B, B − A and A ∩ B are always mutually disjoint.</div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px">@@VU@@@@VI@@@@VAB@@@@VBA@@@@VC@@@@VCU@@@@VCI@@@@VSYM@@</div>
<h4 class="ssh">Properties / Laws (Table 4.2)</h4>
<table><tr><th>Law</th><th>Union form</th><th>Intersection form</th></tr>
<tr><td>Commutative</td><td><span class="f">A ∪ B = B ∪ A</span></td><td><span class="f">A ∩ B = B ∩ A</span></td></tr>
<tr><td>Associative</td><td><span class="f">(A ∪ B) ∪ C = A ∪ (B ∪ C)</span></td><td><span class="f">(A ∩ B) ∩ C = A ∩ (B ∩ C)</span></td></tr>
<tr><td>Distributive</td><td><span class="f">A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C)</span></td><td><span class="f">A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)</span></td></tr>
<tr><td>Identity (∅ for ∪, U for ∩)</td><td><span class="f">A ∪ ∅ = A</span></td><td><span class="f">A ∩ U = A</span></td></tr>
<tr><td>Laws of U and ∅</td><td><span class="f">U ∪ A = U</span></td><td><span class="f">∅ ∩ A = ∅</span></td></tr>
<tr><td>Idempotent</td><td><span class="f">A ∪ A = A</span></td><td><span class="f">A ∩ A = A</span></td></tr>
<tr><td>Complement laws</td><td><span class="f">A ∪ A′ = U</span></td><td><span class="f">A ∩ A′ = ∅</span></td></tr>
<tr><td><b>De Morgan's laws</b></td><td><span class="f">(A ∪ B)′ = A′ ∩ B′</span></td><td><span class="f">(A ∩ B)′ = A′ ∪ B′</span></td></tr>
<tr><td>Double complement; ∅ &amp; U</td><td colspan="2"><span class="f">(A′)′ = A</span> · <span class="f">∅′ = U</span> · <span class="f">U′ = ∅</span></td></tr>
<tr><td>Difference</td><td colspan="2"><span class="f">A − B ≠ B − A</span> (in general) · <span class="f">A − B = A ∩ B′</span> · <span class="f">(A − B) ∪ (A ∩ B) ∪ (B − A) = A ∪ B</span></td></tr>
<tr><td>If B ⊂ A</td><td><span class="f">A ∪ B = A</span></td><td><span class="f">A ∩ B = B</span> (and A′ ⊂ B′)</td></tr></table>
<p style="font-size:.88em;color:#5b6075">Book note: Table 4.2 prints the distributive law as "A ∩ (B ∩ C) = (A ∩ B) ∪ (A ∩ C)"; the correct law is A ∩ (B <b>∪</b> C) = (A ∩ B) ∪ (A ∩ C) ("∩ distributes over ∪").</p>
<div class="memo"><h4>🧠 De Morgan in one line</h4><span class="big">"Break the bar, change the sign"</span> — take the complement inside each set and flip ∪ ↔ ∩. Also: ∪ = "or" = cup (holds more), ∩ = "and" = cap (common part).</div>
<div class="two">
<div class="ex"><div class="q">Union and intersection: A = letters of MATHEMATICS, B = letters of TRIGONOMETRY.</div><div class="sol">A = {M, A, T, H, E, I, C, S}, B = {T, R, I, G, O, N, M, E, Y}.<br>A ∩ B = <span class="ans">{M, T, E, I}</span>; A ∪ B = <span class="ans">{M, A, T, H, E, I, C, S, R, G, O, N, Y}</span> (13 elements)</div></div>
<div class="ex"><div class="q">A = {x : x = 2n − 1, n ∈ N}, B = {x : x = 2n, n ∈ N}; also A = {x : x = sin θ, 0 ≤ θ ≤ 90°}, B = {x : x = cos θ, 0 ≤ θ ≤ 90°}.</div><div class="sol">Odd and even naturals: A ∩ B = <span class="ans">∅</span>, A ∪ B = <span class="ans">N</span>.<br>sin θ and cos θ both take every value from 0 to 1 ⇒ A = B = [0, 1], so A ∪ B = A ∩ B = <span class="ans">[0, 1]</span>. (The book's key prints {0, 1}; the full interval is correct.)</div></div>
</div>
<div class="ex"><div class="q">U = {1, …, 8}, A = {1, 2, 3, 4}, B = {3, 4, 6}, C = {5, 6, 7, 8}. Find A − (B ∪ C), A ∩ C′, B′ ∩ C′, B′ ∪ A′, A − (B ∪ C)′.</div><div class="sol">B ∪ C = {3, 4, 5, 6, 7, 8} ⇒ A − (B ∪ C) = <b>{1, 2}</b>; C′ = {1, 2, 3, 4} ⇒ A ∩ C′ = <b>{1, 2, 3, 4}</b>; B′ = {1, 2, 5, 7, 8} ⇒ B′ ∩ C′ = <b>{1, 2}</b>; A′ = {5, 6, 7, 8} ⇒ B′ ∪ A′ = <b>{1, 2, 5, 6, 7, 8}</b>; (B ∪ C)′ = {1, 2} ⇒ A − {1, 2} = <span class="ans">{3, 4}</span></div></div>
<div class="ex"><div class="q">Verify De Morgan's laws: U = {1, …, 10}, A = {1, 2, 3, 4, 5}, B = {2, 4, 6, 8}.</div><div class="sol">A ∪ B = {1, 2, 3, 4, 5, 6, 8} ⇒ (A ∪ B)′ = {7, 9, 10}. A′ = {6, 7, 8, 9, 10}, B′ = {1, 3, 5, 7, 9, 10} ⇒ A′ ∩ B′ = {7, 9, 10} ✓.<br>A ∩ B = {2, 4} ⇒ (A ∩ B)′ = {1, 3, 5, 6, 7, 8, 9, 10}; A′ ∪ B′ = {1, 3, 5, 6, 7, 8, 9, 10} ✓ <span class="ans">Both laws verified</span></div></div>
<div class="two">
<div class="ex"><div class="q">A = primes &lt; 20, B = even numbers &lt; 15. Find A ∩ B, A − B, (A ∪ B)′ (U = {1, 2, …, 19}).</div><div class="sol">A = {2, 3, 5, 7, 11, 13, 17, 19}, B = {2, 4, …, 14}. A ∩ B = <b>{2}</b>; A − B = <b>{3, 5, 7, 11, 13, 17, 19}</b>; A ∪ B leaves <span class="ans">{1, 9, 15, 16, 18}</span> (book assumes U = {1, …, 19}).</div></div>
<div class="ex"><div class="q">A = {x : x<sup>2</sup> − 5x + 6 = 0}, B = {x : x<sup>2</sup> − 3x + 2 = 0}. A ∪ B, A ∩ B; is A − B = B − A?</div><div class="sol">A = {2, 3}, B = {1, 2}. A ∪ B = {1, 2, 3}, A ∩ B = {2}. A − B = {3}, B − A = {1} ⇒ <span class="ans">A − B ≠ B − A</span></div></div>
</div>
<div class="ex"><div class="q">If A ⊂ B, prove (i) A ∩ B = A (ii) A ∪ B = B (iii) B′ ⊂ A′.</div><div class="sol">(i) x ∈ A ⇒ x ∈ B (A ⊂ B) ⇒ x ∈ A ∩ B, so A ⊆ A ∩ B; and A ∩ B ⊆ A always ⇒ equal. (ii) x ∈ A ∪ B ⇒ x ∈ A or x ∈ B ⇒ x ∈ B in both cases, so A ∪ B ⊆ B; B ⊆ A ∪ B always ⇒ equal. (iii) x ∈ B′ ⇒ x ∉ B ⇒ x ∉ A (else x ∈ B) ⇒ x ∈ A′. <span class="ans">Hence B′ ⊂ A′.</span></div></div>
<div class="tip"><h4>💡 Presentation tip (Venn diagram questions)</h4>Draw the rectangle U, label A, B, shade only the required region and write the set below the diagram. For (A ∪ B)′ shade outside both circles; for (A ∩ B)′ shade everything except the lens; A′ ∩ B′ looks the same as (A ∪ B)′ and A′ ∪ B′ the same as (A ∩ B)′ — that <i>is</i> De Morgan.</div>

<h3 class="sh">4.8 Practical Problems on Operations on Sets (Counting)</h3>
<div class="two">@@REG2@@@@REG3@@</div>
<div class="fbig">n(A ∪ B) = n(A) + n(B) &nbsp;(if A ∩ B = ∅) &nbsp;&nbsp;|&nbsp;&nbsp; n(A ∪ B) = n(A) + n(B) − n(A ∩ B) &nbsp;(in general)</div>
<p><b>Why:</b> A ∪ B = (A − B) ∪ (A ∩ B) ∪ (B − A), mutually disjoint. So n(A ∪ B) = n(A − B) + n(A ∩ B) + n(B − A) + n(A ∩ B) − n(A ∩ B) = n(A) + n(B) − n(A ∩ B).</p>
<div class="fbig">n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A ∩ B) − n(B ∩ C) − n(A ∩ C) + n(A ∩ B ∩ C)</div>
<p><b>Proof idea:</b> n(A ∪ (B ∪ C)) = n(A) + n(B ∪ C) − n(A ∩ (B ∪ C)); use A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C) and n((A ∩ B) ∩ (A ∩ C)) = n(A ∩ B ∩ C).</p>
<table><tr><th>Useful results</th><th>Formula</th></tr>
<tr><td>Only A (A but not B)</td><td><span class="f">n(A − B) = n(A ∩ B′) = n(A) − n(A ∩ B)</span></td></tr>
<tr><td>Neither A nor B</td><td><span class="f">n(A′ ∩ B′) = n((A ∪ B)′) = n(U) − n(A ∪ B)</span></td></tr>
<tr><td>Exactly one of A, B</td><td><span class="f">n(A) + n(B) − 2 n(A ∩ B)</span></td></tr>
<tr><td>Not both</td><td><span class="f">n((A ∩ B)′) = n(U) − n(A ∩ B)</span></td></tr>
<tr><td>Only A (three sets)</td><td><span class="f">n(A) − n(A ∩ B) − n(A ∩ C) + n(A ∩ B ∩ C)</span></td></tr>
<tr><td>Exactly two (three sets)</td><td><span class="f">n(A∩B) + n(B∩C) + n(A∩C) − 3 n(A∩B∩C)</span></td></tr>
<tr><td>Exactly one (three sets)</td><td><span class="f">n(A)+n(B)+n(C) − 2[n(A∩B)+n(B∩C)+n(A∩C)] + 3 n(A∩B∩C)</span></td></tr>
<tr><td>Least possible n(A ∩ B)</td><td><span class="f">n(A) + n(B) − n(U)</span> (since n(A ∪ B) ≤ n(U))</td></tr></table>
<div class="tip"><h4>💡 Region (a, b, c …) method — the book's method</h4>Draw the Venn diagram, call each region a, b, c, … , write one equation per given fact, then solve <b>from the innermost region outwards</b> (all three → pairs → single). Total of all regions + "none" = n(U). This gives full method marks even if the formula is forgotten.</div>
<div class="two">
<div><div class="ex"><div class="q">(Ex 15) 20 family members; 12 like tea, 15 like coffee; each likes at least one. How many like (i) both (ii) only tea (iii) only coffee?</div><div class="sol">n(T ∪ C) = 20 = 12 + 15 − n(T ∩ C) ⇒ n(T ∩ C) = <span class="ans">7</span>. Only tea = n(T ∩ C′) = 12 − 7 = <span class="ans">5</span>; only coffee = 15 − 7 = <span class="ans">8</span>.<br>Region method: a + b + c = 20, a + b = 12, b + c = 15 ⇒ c = 8, b = 7, a = 5.</div></div>@@TEA@@</div>
<div><div class="ex"><div class="q">(Ex 16) 400 people speak Hindi or English or both; 230 speak Hindi only, 70 speak both. How many speak English only?</div><div class="sol">230 + 70 + x = 400 ⇒ x = <span class="ans">100</span></div></div>@@HIN@@</div>
</div>
<div class="two">
<div class="ex"><div class="q">(Ex 17) 70 people: 45 Hindi, 33 English, 10 neither. Both? Only English?</div><div class="sol">n(H ∪ E) = 70 − 10 = 60. Both = 45 + 33 − 60 = <span class="ans">18</span>; only English = 33 − 18 = <span class="ans">15</span></div></div>
<div class="ex"><div class="q">(Ex 18) In a town 25% families own a phone, 15% a car, 65% neither; 2000 families own both. % owning a car or a phone? Number of families?</div><div class="sol">Take 100 families: a + b = 25, b + c = 15, a + b + c = 100 − 65 = 35 ⇒ b = 5, a = 20, c = 10. Car or phone = <span class="ans">35%</span>. Both = 5% of x = 2000 ⇒ x = <span class="ans">40,000 families</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">(Ex 19) 500 car owners: 400 own car A, 200 own car B, 50 own both. Is the data correct?</div><div class="sol">a + b = 400, b + c = 200, b = 50 ⇒ a = 350, c = 150. n(A ∪ B) = 350 + 50 + 150 = 550 &gt; 500 = n(U) — impossible. <span class="ans">Data is incorrect.</span></div></div>
<div class="ex"><div class="q">(Ex 20, MCQ) n(A) = 200, n(B) = 300, n(A ∩ B) = 100. Then n(A′ ∩ B′) = 300 provided n(U) = (i) 600 (ii) 700 (iii) 800 (iv) 900</div><div class="sol">n(A ∪ B) = 200 + 300 − 100 = 400. n(U) = n(A ∪ B) + n(A′ ∩ B′) = 400 + 300 = <span class="ans">700 (ii)</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">(Ex 21) Survey of 1000 consumers: 720 like product A, 450 like B. Least number that like both?</div><div class="sol">x + y = 720, y + z = 450 (y = both). Adding: (x + y + z) + y = 1170. Since x + y + z ≤ 1000: 1170 ≤ 1000 + y ⇒ y ≥ 170. <span class="ans">Least = 170</span></div></div>
<div class="ex"><div class="q">(Ex 23) Class of 35; 17 take Maths; each takes Maths or Economics. Economics but not Maths?</div><div class="sol">a + b + c = 35, a + b = 17 ⇒ c = <span class="ans">18</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">(Ex 22) 60 people: 25 read H, 26 read T, 26 read I; 9 read H &amp; I, 11 read H &amp; T, 8 read T &amp; I, 3 read all. Find (i) at least one (ii) exactly one.</div><div class="sol">(i) 25 + 26 + 26 − 11 − 8 − 9 + 3 = <span class="ans">52</span><br>Regions: all = 3; H∩T only 8, H∩I only 6, T∩I only 5; H only 25 − 8 − 6 − 3 = 8, T only 26 − 8 − 5 − 3 = 10, I only 26 − 6 − 5 − 3 = 12.<br>(ii) 8 + 10 + 12 = <span class="ans">30</span></div></div>
@@NEWS@@
</div>
<div class="two">
<div class="ex"><div class="q">(Ex 24, case study) 25 people: 15 used masks (M), 14 social distancing (S), 5 masks &amp; hand-washing (W), 9 S &amp; M, 3 all three, 4 S &amp; W, 4 only S. Everyone took at least one measure. Find (i) only W (ii) S and W but not M (iii) only M.</div><div class="sol">e = 3, a = 4; b + e = 4 ⇒ b = 1; d + e = 9 ⇒ d = 6; e + f = 5 ⇒ f = 2; d + e + f + g = 15 ⇒ g = 4; total 25 ⇒ c = 25 − 20 = 5.<br>(i) <span class="ans">5</span> (ii) b = <span class="ans">1</span> (iii) g = <span class="ans">4</span></div></div>
@@COVID@@
</div>
<div class="two">
<div class="ex"><div class="q">100 students: 72 like Maths, 65 Science, 58 both. Only Maths? Only Science? Neither?</div><div class="sol">Only M = 72 − 58 = <span class="ans">14</span>; only S = 65 − 58 = <span class="ans">7</span>; n(M ∪ S) = 79 ⇒ neither = 100 − 79 = <span class="ans">21</span>. (Book key prints 79 for "neither" — 79 is "at least one".)</div></div>
<div class="ex"><div class="q">50 students: Cricket 30, Football 25, Basketball 20; C&amp;F 10, F&amp;B 12, C&amp;B 8, all 5. At least one? Exactly two? None?</div><div class="sol">30 + 25 + 20 − 10 − 12 − 8 + 5 = <span class="ans">50</span>; exactly two = (10−5) + (12−5) + (8−5) = <span class="ans">15</span>; none = 50 − 50 = <span class="ans">0</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">(Case study) 150 students: Programming A = 85, Data Science B = 70, both 35. (i) exactly one course (ii) A′ ∩ B′ and its meaning.</div><div class="sol">(i) (85 − 35) + (70 − 35) = <span class="ans">85</span>. (ii) n(A ∪ B) = 120 ⇒ n(A′ ∩ B′) = 150 − 120 = <span class="ans">30</span> students enrolled in <b>neither</b> course.</div></div>
<div class="ex"><div class="q">MCQ: y% voted for A, (y + 30)% for B, 20% did not vote. y = ?  /  70 students: 50% failed Test I, 40% failed Test II, 21 failed both. Passed both?</div><div class="sol">y + y + 30 = 80 ⇒ <span class="ans">y = 25</span>.  Failed I = 35, failed II = 28 ⇒ failed at least one = 35 + 28 − 21 = 42 ⇒ passed both = 70 − 42 = <span class="ans">28</span></div></div>
</div>
<div class="ex"><div class="q">(Case study — RBI digital payments) 1000 young adults: UPI A = 650, Wallets B = 520, Cards C = 480; A∩B = 350, A∩C = 280, B∩C = 240, all three = 150. Find (i) UPI or Wallets but not Cards (ii) only Cards (iii) not UPI but at least one other (iv) exactly two methods.</div><div class="sol">(i) n(A ∪ B) − n((A ∪ B) ∩ C) = (650 + 520 − 350) − (280 + 240 − 150) = 820 − 370 = <span class="ans">450</span><br>(ii) 480 − 280 − 240 + 150 = <span class="ans">110</span><br>(iii) n(B ∪ C) − n(A ∩ (B ∪ C)) = (520 + 480 − 240) − (350 + 280 − 150) = 760 − 480 = <span class="ans">280</span><br>(iv) (350 − 150) + (280 − 150) + (240 − 150) = 200 + 130 + 90 = <span class="ans">420</span><br><small>Note: these data give n(A ∪ B ∪ C) = 930, so "80 use none" in the book is slightly inconsistent (should be 70); the four answers above don't use it.</small></div></div>
<div class="ex"><div class="q">(Case study — NEP electives) 600 students: AI A = 280, Financial Literacy B = 240, Env. Science C = 200; A∩B = 110, A∩C = 90, B∩C = 70, all 40. Find (i) AI or FL but not ES (ii) only FL (iii) at least one course but not AI (iv) exactly two.</div><div class="sol">(i) (280 + 240 − 110) − (90 + 70 − 40) = 410 − 120 = <span class="ans">290</span> (ii) 240 − 110 − 70 + 40 = <span class="ans">100</span> (iii) (240 + 200 − 70) − (110 + 90 − 40) = 370 − 160 = <span class="ans">210</span> (iv) 70 + 50 + 30 = <span class="ans">150</span></div></div>
<div class="trap"><h4>🪤 Common mistakes in counting problems</h4><ul>
<li>"Only A" ≠ n(A). Subtract the overlaps.</li><li>In 3-set problems fill the <b>centre first</b>; "both A and B" given in data <i>includes</i> those in all three.</li>
<li>"At least one" = n(A ∪ B ∪ C); "none" = n(U) − that.</li><li>Least overlap uses n(A ∪ B) ≤ n(U) ⇒ answer is "≥", not "&gt;".</li></ul></div>

<h4 class="ssh">MCQ &amp; Assertion–Reason practice (book)</h4>
<table><tr><th style="width:52%">Question</th><th>Answer &amp; reason</th></tr>
<tr><td>n(A) + n(B) equals?</td><td>(c) n(A ∪ B) + n(A ∩ B)</td></tr>
<tr><td>A = even naturals, B = primes; A − B is?</td><td>A − B = {4, 6, 8, …} — <b>an infinite set (b)</b>. (Book key says (d) null set — that is wrong: only 2 is removed.)</td></tr>
<tr><td>U = triangles, P = isosceles, Q = equilateral, R = right-angled; P ∩ Q and R − P?</td><td>P ∩ Q = <b>equilateral triangles</b> (every equilateral is isosceles); R − P = non-isosceles right-angled triangles. Book key: (a); its first part should read "equilateral".</td></tr>
<tr><td>A = ∅; n(P(A))?</td><td>2<sup>0</sup> = <b>1</b> (a) — P(∅) = {∅}. (Book key prints (b) 0, which is wrong.)</td></tr>
<tr><td>Which is not correct: N ⊂ R, N ⊂ Q, Q ⊂ R, Z ⊂ N?</td><td>(d) Z ⊂ N (−1 ∉ N)</td></tr>
<tr><td>A = {1, 2, 3, 5, 9}: not true — 0 ∉ A, 3 ∈ A, {3} ∈ A, {3} ⊂ A?</td><td><b>(c) {3} ∈ A</b> is false ({3} is a subset, not an element). (Book key prints (a), but 0 ∉ A is true.)</td></tr>
<tr><td>100 know Hindi, 50 English, 25 both; each knows at least one. Group size?</td><td>100 + 50 − 25 = <b>125</b> (d)</td></tr>
<tr><td>n(A) = 15, n(B) = 20, n(A ∪ B) = 28. Disjoint? n(A ∩ B), n(A − B)?</td><td>15 + 20 − 28 = 7 ≠ 0 ⇒ <b>not disjoint</b>; n(A ∩ B) = 7; n(A − B) = 15 − 7 = 8</td></tr>
</table>
<table><tr><th style="width:52%">Assertion (A) – Reason (R)</th><th>Answer</th></tr>
<tr><td>A: A ⊆ B, B ⊆ C ⇒ A ⊆ (B ∩ C). R: B ⊆ C ⇒ B ∩ C = B.</td><td><b>(a)</b> both true, R explains A (B ∩ C = B ⊇ A)</td></tr>
<tr><td>A: A ∩ B = A ∪ B ⇒ A = B. R: A ∩ B ⊆ A ∪ B always.</td><td><b>(b)</b> both true, R not the explanation</td></tr>
<tr><td>A: A = {1, 2, {3, 4}} ⇒ {3, 4} ⊂ A. R: if x ∈ A then {x} ⊂ A.</td><td><b>(d)</b> {3, 4} ∈ A, not ⊂ (3 ∉ A); R is true</td></tr>
<tr><td>A: primes &lt; 10 minus odd numbers &lt; 10 = {2}. R: definition of A − B.</td><td><b>(a)</b> {2, 3, 5, 7} − {1, 3, 5, 7, 9} = {2}</td></tr>
<tr><td>A: A ⊆ B ⊆ C ⇒ A ∪ B = B. R: A ⊆ B ⇒ A ∪ B = A.</td><td><b>(c)</b> A true, R false (A ∪ B = B)</td></tr></table>

<div class="check"><h4>✅ Self-check</h4><ol>
<li>Is "the collection of good cricketers of India" a set? <span class="a">→ No, not well-defined</span></li>
<li>Write {x : x ∈ Z, x<sup>2</sup> ≤ 4} in roster form. <span class="a">→ {−2, −1, 0, 1, 2}</span></li>
<li>n(A) = 4. Number of subsets and proper subsets? <span class="a">→ 16, 15</span></li>
<li>Is ∅ = {0}? <span class="a">→ No; {0} has one element</span></li>
<li>Write {x ∈ R : −2 ≤ x &lt; 5} as an interval and give its length. <span class="a">→ [−2, 5), length 7</span></li>
<li>(A ∪ B)′ = ? (De Morgan) <span class="a">→ A′ ∩ B′</span></li>
<li>U = {1, …, 6}, A = {1, 2, 3}, B = {3, 4}. A − B, A′, A ∩ B′? <span class="a">→ {1, 2}; {4, 5, 6}; {1, 2}</span></li>
<li>n(A) = 30, n(B) = 25, n(A ∪ B) = 45. n(A ∩ B)? <span class="a">→ 10</span></li>
<li>n(U) = 50, n(A ∪ B) = 42. Neither A nor B? <span class="a">→ 8</span></li>
<li>[1, 4] ∩ (3, 7) = ? <span class="a">→ (3, 4]</span></li></ol></div>

<div class="card"><h3>Formula &amp; key-points recap</h3>
<div class="fgrid">
<span class="f">A ⊂ B ⇔ (a ∈ A ⇒ a ∈ B)</span><span class="f">A = B ⇔ A ⊆ B and B ⊆ A</span>
<span class="f">n(P(A)) = 2<sup>n</sup>; proper subsets 2<sup>n</sup> − 1</span><span class="f">n(∅) = 0; P(∅) = {∅}</span>
<span class="f">A ∪ B = {x : x ∈ A or x ∈ B}</span><span class="f">A ∩ B = {x : x ∈ A and x ∈ B}</span>
<span class="f">A − B = {x : x ∈ A, x ∉ B} = A ∩ B′</span><span class="f">A′ = U − A</span>
<span class="f">(A ∪ B)′ = A′ ∩ B′</span><span class="f">(A ∩ B)′ = A′ ∪ B′</span>
<span class="f">A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)</span><span class="f">A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C)</span>
<span class="f">n(A ∪ B) = n(A) + n(B) − n(A ∩ B)</span><span class="f">n(A − B) = n(A) − n(A ∩ B)</span>
<span class="f">n(A′ ∩ B′) = n(U) − n(A ∪ B)</span><span class="f">length of (a, b) / [a, b] = b − a</span></div>
<div class="fbig" style="font-size:1em">n(A∪B∪C) = n(A)+n(B)+n(C) − n(A∩B) − n(B∩C) − n(A∩C) + n(A∩B∩C)</div></div>
</section>
'''
rep = {
    '@@NL1@@': fig(numline(0, 5, points=[(2, True), (3, True)], w=280), 'A = {2, 3} (two points)'),
    '@@NL2@@': fig(numline(-4, 3, points=[(v, True) for v in range(-3, 3)], w=280), '{−3, −2, −1, 0, 1, 2} (six points)'),
    '@@NL3@@': fig(numline(-4, 3, seg=(-3, 2, True, True), w=280), '[−3, 2] closed: −3 ≤ x ≤ 2'),
    '@@NL4@@': fig(numline(-4, 3, seg=(-3, 2, False, False), w=280), '(−3, 2) open: −3 &lt; x &lt; 2'),
    '@@NL5@@': fig(numline(-4, 3, seg=(-3, 2, False, True), w=280), '(−3, 2]: −3 &lt; x ≤ 2'),
    '@@NL6@@': fig(numline(-4, 3, seg=(-3, 2, True, False), w=280), '[−3, 2): −3 ≤ x &lt; 2'),
    '@@ITAB@@': itab, '@@F11@@': V['f11'], '@@DISJ@@': V['disj'], '@@SUB@@': V['sub'], '@@JOB@@': V['job'],
    '@@VU@@': V['union'], '@@VI@@': V['inter'], '@@VAB@@': V['AmB'], '@@VBA@@': V['BmA'], '@@VC@@': V['compA'],
    '@@VCU@@': V['compU'], '@@VCI@@': V['compI'], '@@VSYM@@': V['sym'], '@@TEA@@': V['tea'], '@@HIN@@': V['hin'],
    '@@NEWS@@': V['news'], '@@COVID@@': V['covid'], '@@REG2@@': V['reg2'], '@@REG3@@': V['reg3'],
}
for k, v in rep.items():
    detail = detail.replace(k, v)
assert '@@' not in detail
open(OUT + 'ch04_detail.html', 'w').write(detail)

# ---------------- cheat ----------------
mini = lambda sh, cap: fig(venn2(sh).replace('width="150" height="96"', 'width="100" height="64"', 1), cap)
cheat = HEAD(SUB) + '''<div class="cols">
<div class="card"><h3>Set &amp; representation</h3>Set = <b>well-defined</b> collection of <b>distinct</b> objects ("talented singers" ✗).<br>
<b>Roster</b>: {a, e, i, o, u} — no repeats, order irrelevant (FOLLOW = {F, O, L, W}).<br><b>Set-builder</b>: {x : x ∈ N, x &lt; 6}. ∈ belongs, ∉ does not.<br>
N natural · W whole · Z integers · Q rationals · R reals · Z<sup>+</sup>, Q<sup>+</sup>, R<sup>+</sup> positive. <span class="f">N ⊂ W ⊂ Z ⊂ Q ⊂ R</span></div>
<div class="card t6"><h3>Types of sets</h3><table>
<tr><td>Empty ∅ = { }</td><td>no element, n = 0, finite</td></tr><tr><td>Singleton</td><td>one element: {2}, {0}, {∅}</td></tr>
<tr><td>Finite</td><td>countable n(A) (cardinal number)</td></tr><tr><td>Infinite</td><td>N, R, odd numbers</td></tr>
<tr><td>Equal</td><td>same elements</td></tr><tr><td>Equivalent</td><td>n(A) = n(B)</td></tr><tr><td>Disjoint</td><td>A ∩ B = ∅</td></tr></table></div>
<div class="card t7"><h3>Subsets &amp; power set</h3>A ⊂ B if a ∈ A ⇒ a ∈ B. ∅ ⊂ every set; A ⊂ A.<br><span class="f">A = B ⇔ A ⊆ B and B ⊆ A</span>.<br>
P(A) = set of all subsets. <b>n(P(A)) = 2<sup>n</sup></b>, proper subsets 2<sup>n</sup> − 1. P(∅) = {∅} (1 element).<br>
A = {1, 2, {3}}: {3} <b>∈</b> A, 3 ∉ A, {{3}} ⊂ A.<br>U = universal set (rectangle), superset of all sets in context.</div>
<div class="card t3"><h3>Intervals (subsets of R)</h3><table class="c">
<tr><td>[a, b]</td><td>a ≤ x ≤ b</td><td>(a, b)</td><td>a &lt; x &lt; b</td></tr><tr><td>[a, b)</td><td>a ≤ x &lt; b</td><td>(a, b]</td><td>a &lt; x ≤ b</td></tr>
<tr><td>(a, ∞)</td><td>x &gt; a</td><td>[a, ∞)</td><td>x ≥ a</td></tr><tr><td>(−∞, b)</td><td>x &lt; b</td><td>(−∞, b]</td><td>x ≤ b</td></tr></table>
(−∞, ∞) = R. [ ] / ● included; ( ) / ○ excluded; ∞ always ( ). Length = b − a. [0, 3] ∪ [2, 6) = [0, 6).</div>
<div class="card"><h3>Operations</h3>
<span class="f">A ∪ B = {x : x ∈ A or x ∈ B}</span><br><span class="f">A ∩ B = {x : x ∈ A and x ∈ B}</span><br><span class="f">A − B = {x : x ∈ A, x ∉ B} = A ∩ B′</span><br><span class="f">A′ = {x ∈ U : x ∉ A} = U − A</span>
<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:2px">@@M1@@@@M2@@@@M3@@@@M4@@@@M5@@@@M6@@</div></div>
<div class="card t4"><h3>Laws</h3><table>
<tr><td>Commutative</td><td>A∪B = B∪A, A∩B = B∩A</td></tr><tr><td>Associative</td><td>(A∪B)∪C = A∪(B∪C); same for ∩</td></tr>
<tr><td>Distributive</td><td>A∩(B∪C) = (A∩B)∪(A∩C)<br>A∪(B∩C) = (A∪B)∩(A∪C)</td></tr><tr><td>Identity</td><td>A∪∅ = A, A∩U = A</td></tr>
<tr><td>U, ∅</td><td>A∪U = U, A∩∅ = ∅</td></tr><tr><td>Idempotent</td><td>A∪A = A∩A = A</td></tr><tr><td>Complement</td><td>A∪A′ = U, A∩A′ = ∅, (A′)′ = A, ∅′ = U, U′ = ∅</td></tr>
<tr><td><b>De Morgan</b></td><td><b>(A∪B)′ = A′∩B′, (A∩B)′ = A′∪B′</b></td></tr><tr><td>B ⊂ A</td><td>A∪B = A, A∩B = B</td></tr></table></div>
<div class="memo"><h4>🧠 Tricks</h4><span class="big">Break the bar, flip the sign</span> (De Morgan).<br>∪ cup = "or" (more); ∩ cap = "and" (common). ∈ element↔set, ⊂ set↔set.</div>
<div class="card t5"><h3>Counting formulas</h3>
<span class="f">n(A∪B) = n(A) + n(B) − n(A∩B)</span> (= n(A)+n(B) if disjoint)<br>
<span class="f">n(A−B) = n(A) − n(A∩B)</span> (only A)<br><span class="f">n(A′∩B′) = n(U) − n(A∪B)</span> (neither)<br>
Exactly one = n(A) + n(B) − 2n(A∩B)<br>Least n(A∩B) = n(A) + n(B) − n(U)<br>
<span class="f">n(A∪B∪C) = ΣA − Σ(pairs) + n(A∩B∩C)</span><br>Exactly two = Σ(pairs) − 3n(A∩B∩C)<br>Only A = n(A) − n(A∩B) − n(A∩C) + n(A∩B∩C)</div>
<div class="tip"><h4>💡 Region method</h4>Draw Venn, name regions a, b, c…, one equation per fact, fill the <b>centre first</b>, then pairs, then singles; all regions + none = n(U). E.g. 20 people, tea 12, coffee 15 ⇒ both 7, only tea 5, only coffee 8.</div>
<div class="trap"><h4>🪤 Traps</h4><ul><li>{0} ≠ ∅; ∅ is finite; P(∅) has 1 element.</li><li>A − B ≠ B − A.</li><li>"Only A" ≠ n(A).</li><li>Data check: if computed n(A∪B) &gt; n(U), data is incorrect.</li><li>sin θ, cos θ on [0°, 90°] give the interval [0, 1], not {0, 1}.</li></ul></div>
<div class="card t6"><h3>Intervals on the number line</h3>@@CN1@@@@CN2@@@@CN3@@@@CN4@@</div>
<div class="card t1"><h3>3-set Venn: region formulas</h3>@@CR3@@
<span class="f">s</span> = n(A∩B∩C) · <span class="f">p</span> = n(A∩B) − s · <span class="f">q</span> = n(A∩C) − s · <span class="f">r</span> = n(B∩C) − s<br>
<span class="f">a</span> = n(A) − p − q − s (only A) · similarly b, c<br>Exactly one = a + b + c · Exactly two = p + q + r · At least one = sum of all 7 · None = n(U) − at least one</div>
<div class="card t7"><h3>Question type → quick method</h3><table>
<tr><td>Is it a set?</td><td>"best / talented / good / intelligent" ⇒ not well-defined</td></tr>
<tr><td>Roster ↔ set-builder</td><td>find the common property; check first &amp; last element</td></tr>
<tr><td>∈, ∉, ⊂, ⊄</td><td>element vs set-of-elements; ∅ ⊂ every set</td></tr>
<tr><td>Number of subsets</td><td>2<sup>n</sup>; proper 2<sup>n</sup> − 1; 2<sup>m</sup> − 2<sup>n</sup> = 56 ⇒ m = 6, n = 3</td></tr>
<tr><td>Interval ↔ set-builder</td><td>[ ] ≤ , ( ) &lt;</td></tr>
<tr><td>Union/intersection/diff.</td><td>list elements; A − B keeps only A's own elements</td></tr>
<tr><td>Verify De Morgan</td><td>compute both sides separately, then compare</td></tr>
<tr><td>Survey (2 or 3 sets)</td><td>formula or region method; check total ≤ n(U)</td></tr>
<tr><td>Least overlap</td><td>n(A) + n(B) − n(U): 720 + 450 − 1000 = 170</td></tr></table></div>
<div class="card t5"><h3>Must-know results</h3><ul>
<li>A ∪ B = (A − B) ∪ (A ∩ B) ∪ (B − A), three disjoint parts.</li>
<li>A − B, B − A, A ∩ B are mutually disjoint.</li>
<li>A ∩ B = A ∪ B ⇒ A = B. If A ⊆ B ⊆ C then A ∪ B = B, A ⊆ B ∩ C.</li>
<li>If A ⊂ B then B′ ⊂ A′.</li>
<li>Equal sets: {−2, 3} = roots of x<sup>2</sup> − x − 6 = 0; letters of ASSET = letters of EAST.</li>
<li>A = {1, 2, {3, 4}}: {3, 4} ∈ A but {3, 4} ⊄ A.</li></ul></div>
</div></section>
'''
for k, (sh, cap) in zip(['@@M1@@', '@@M2@@', '@@M3@@', '@@M4@@', '@@M5@@', '@@M6@@'],
                        [('union', 'A∪B'), ('inter', 'A∩B'), ('AmB', 'A−B'), ('compA', 'A′'), ('compU', '(A∪B)′'), ('compI', '(A∩B)′')]):
    cheat = cheat.replace(k, mini(sh, cap))
cheat = (cheat.replace('@@CN1@@', fig(numline(-4, 3, seg=(-3, 2, True, True), w=240, h=40), '[−3, 2]'))
 .replace('@@CN2@@', fig(numline(-4, 3, seg=(-3, 2, False, False), w=240, h=40), '(−3, 2)'))
 .replace('@@CN3@@', fig(numline(-4, 3, seg=(-3, 2, False, True), w=240, h=40), '(−3, 2]'))
 .replace('@@CN4@@', fig(numline(-4, 3, seg=(-1, None, True, False), w=240, h=40), '[−1, ∞)'))
 .replace('@@CR3@@', fig(venn3(('A', 'B', 'C'), {'a': 'a', 'b': 'b', 'c': 'c', 'ab': 'p', 'ac': 'q', 'bc': 'r', 'abc': 's'}), '')))
assert '@@' not in cheat
open(OUT + 'ch04_cheat.html', 'w').write(cheat)

quick = '''<div class="qchap t2"><h3><span class="n">Ch 4</span>Sets</h3>
<ul><li>Set = well-defined collection of distinct objects; roster {…} / set-builder {x : property}. N ⊂ W ⊂ Z ⊂ Q ⊂ R.</li>
<li>∅ (n = 0, finite) · singleton · finite/infinite · equal (same elements) · equivalent (n equal) · disjoint (A∩B = ∅).</li>
<li>A ⊂ B: a∈A ⇒ a∈B; ∅ ⊂ A; A = B ⇔ A⊆B &amp; B⊆A. <b>n(P(A)) = 2<sup>n</sup></b>, proper 2<sup>n</sup> − 1, P(∅) = {∅}.</li>
<li>[a,b] a≤x≤b · (a,b) a&lt;x&lt;b · [a,b) · (a,b] · (a,∞) x&gt;a · (−∞,b] x≤b; ● incl, ○ excl; length b − a.</li></ul>
<div class="fgrid c3"><span class="f">A∪B: in A or B</span><span class="f">A∩B: in both</span><span class="f">A−B = A∩B′</span><span class="f">A′ = U − A</span>
<span class="f">(A∪B)′ = A′∩B′</span><span class="f">(A∩B)′ = A′∪B′</span><span class="f">A∩(B∪C) = (A∩B)∪(A∩C)</span><span class="f">A∪(B∩C) = (A∪B)∩(A∪C)</span>
<span class="f">A∪A′ = U, A∩A′ = ∅</span><span class="f">(A′)′ = A, ∅′ = U, U′ = ∅</span>
<span class="f">n(A∪B) = n(A)+n(B)−n(A∩B)</span><span class="f">n(A−B) = n(A)−n(A∩B)</span><span class="f">n(A′∩B′) = n(U)−n(A∪B)</span><span class="f">min n(A∩B) = n(A)+n(B)−n(U)</span></div>
<div class="fbig" style="font-size:1em;padding:2px">n(A∪B∪C) = n(A)+n(B)+n(C) − n(A∩B) − n(B∩C) − n(A∩C) + n(A∩B∩C)</div></div>
'''
open(OUT + 'ch04_quick.html', 'w').write(quick)
print('ok')
