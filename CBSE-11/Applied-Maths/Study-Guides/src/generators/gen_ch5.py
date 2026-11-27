import sys, itertools
sys.path.insert(0, '/tmp/claude-0/-home-claude/385d873e-0034-523c-b9dc-6b09f673aca8/scratchpad')
import svgh
from svgh import fig, arrow_diag, FONT, ROSE, BLUE
svgh._id = itertools.count(500)
OUT = '/home/claude/am/frag/'
SUB = 'ordered pairs · Cartesian product · relations · domain, range, co-domain · arrow diagrams · number of relations · empty &amp; universal relations'
HEAD = f'''<section class="chap t2">
<div class="chead"><div><div class="cnum">Chapter 5 · Unit II Algebra</div><h2>Relations</h2>
<div class="sub">{SUB}</div></div><div class="cmeta">Unit II · 18 marks</div></div>
'''


def lattice():
    # A = {2,3} on x-axis, B = {4,5} on y-axis
    w, h = 170, 130
    X = lambda v: 25 + v * 22
    Y = lambda v: 115 - v * 18
    s = [f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" {FONT}>']
    s.append(f'<line x1="25" y1="115" x2="{w-8}" y2="115" stroke="#555"/><line x1="25" y1="115" x2="25" y2="6" stroke="#555"/>')
    for v in range(1, 6):
        s.append(f'<text x="{X(v)}" y="126" font-size="9" text-anchor="middle">{v}</text>')
    for v in range(1, 6):
        s.append(f'<text x="18" y="{Y(v)+3}" font-size="9" text-anchor="end">{v}</text>')
    s.append(f'<text x="{w-10}" y="110" font-size="9" fill="{ROSE}" text-anchor="end">A →</text><text x="30" y="12" font-size="9" fill="{BLUE}">B ↑</text>')
    for a in (2, 3):
        for b in (4, 5):
            s.append(f'<line x1="{X(a)}" y1="115" x2="{X(a)}" y2="{Y(b)}" stroke="#ddd" stroke-dasharray="2,2"/>')
            s.append(f'<circle cx="{X(a)}" cy="{Y(b)}" r="3.5" fill="{ROSE}"/>')
            s.append(f'<text x="{X(a)+5}" y="{Y(b)-4}" font-size="8.5">({a},{b})</text>')
    s.append('</svg>')
    return ''.join(s)


fruits = ['apricot', 'apple', 'banana', 'custard apple', 'mango']
FIG = {
    'axb': fig(arrow_diag(['1', '2', '3'], ['a', 'b'], [(i, j) for i in '123' for j in 'ab'], w=200), 'A × B: every element of A joined to every element of B (6 arrows)'),
    'lat': fig(lattice(), 'A × B for A = {2, 3}, B = {4, 5} as points'),
    'fruitR': fig(arrow_diag(['a', 'b', 'c'], fruits, [('a', 'apple'), ('a', 'apricot'), ('b', 'banana'), ('c', 'custard apple')], w=270, bw=46, dy=16, rname='R'), 'R = {(a, b) : a is the first letter of fruit b}'),
    'gt': fig(arrow_diag([str(i) for i in range(1, 7)], [str(i) for i in range(1, 7)], [(str(x), str(y)) for x in range(1, 7) for y in range(1, 7) if x > y], la='A', lb='A', w=200, dy=15, rname='x &gt; y'), 'Ex 7: R = {(x, y) : x &gt; y} on A = {1, …, 6} (15 arrows)'),
    'odd': fig(arrow_diag(['1', '2', '3', '6'], ['2', '4', '8'], [(x, y) for x in ['1', '3'] for y in ['2', '4', '8']], w=200, rname='x − y odd'), 'R = {(1,2), (1,4), (1,8), (3,2), (3,4), (3,8)}'),
    'm3': fig(arrow_diag(['7', '8', '9'], ['4', '5', '6', '7'], [('7', '4'), ('8', '5'), ('9', '6')], w=200), 'y = x − 3: domain {7, 8, 9}, range {4, 5, 6}, co-domain {4, 5, 6, 7}'),
}

detail = HEAD + '''
<div class="card"><h3>Learning outcomes &amp; real-life connections</h3>
<ul><li>Define ordered pairs and tell (a, b) from (b, a) · find the Cartesian product of two finite sets and its cardinality · see a relation as a subset of a Cartesian product · identify domain, co-domain and range · model real situations (students → grades, cities → distances).</li>
<li><b>Applications:</b> pixels as ordered pairs (x, y) in digital images · database JOINs take Cartesian products of tables (customers × orders) · GIS: (latitude, longitude) · 3D modelling: (x, y, z) triplets · chess board = files × ranks, e.g. (e, 4) · marketing: relations between price, advertising and sales.</li></ul></div>

<h3 class="sh">5.1 Ordered Pair</h3>
<div class="def"><div class="dt">Definition</div>An <b>ordered pair</b> is a pair of objects taken in a specific order, written <span class="f">(a, b)</span>: a = <b>first member</b> (component), b = <b>second member</b>. E.g. (pencil, ₹1), (pen, ₹10), (eraser, ₹5): first = item, second = price.</div>
<div class="fbig">(a, b) = (c, d) ⇔ a = c and b = d</div>
<ul><li>The order is meaningful: <span class="f">(a, b) ≠ (b, a)</span> unless a = b.</li>
<li>(a, b) here is <b>neither</b> the interval (a, b) <b>nor</b> the set {a, b} (in a set {a, b} = {b, a}).</li></ul>
<div class="two">
<div class="ex"><div class="q">(Ex 1) (2x, y − 3) = (2, 1). Find x and y.</div><div class="sol">2x = 2 and y − 3 = 1 ⇒ <span class="ans">x = 1, y = 4</span></div></div>
<div class="ex"><div class="q">(Ex 2) (x<sup>2</sup> − 4x, y<sup>2</sup> − y) = (−4, 6). Find x and y.</div><div class="sol">x<sup>2</sup> − 4x + 4 = 0 ⇒ (x − 2)<sup>2</sup> = 0 ⇒ x = 2. y<sup>2</sup> − y − 6 = 0 ⇒ (y − 3)(y + 2) = 0. <span class="ans">x = 2; y = 3 or −2</span></div></div>
</div>
<div class="ex"><div class="q">(Extra) (x/3 + 1, y − 2/3) = (5/3, 1/3). Find x, y.</div><div class="sol">x/3 + 1 = 5/3 ⇒ x/3 = 2/3 ⇒ x = 2; y − 2/3 = 1/3 ⇒ <span class="ans">x = 2, y = 1</span></div></div>

<h3 class="sh">5.2 Cartesian Product of Two Sets</h3>
<div class="def"><div class="dt">Definition</div>For non-empty sets P and Q, the <b>Cartesian product</b> P × Q (in this order) is the set of <b>all</b> ordered pairs with first element from P and second from Q:
<div class="fbig" style="margin-bottom:0">P × Q = {(p, q) : p ∈ P, q ∈ Q}</div></div>
<div class="two">
<div>
<div class="lbl">Notes (book)</div><ol>
<li>In general A × B ≠ B × A; if A × B = B × A then A = B.</li>
<li>A × B = ∅ if A or B (or both) is empty; A × B ≠ ∅ if both are non-empty.</li>
<li><span class="f"><b>n(A × B) = n(A) × n(B)</b></span>: n(A) = p, n(B) = q ⇒ n(A × B) = pq.</li>
<li><span class="f">A × B × C = {(a, b, c) : a ∈ A, b ∈ B, c ∈ C}</span>; (a, b, c) is an <b>ordered triplet</b>; n(A × B × C) = n(A) n(B) n(C).</li>
<li>If A, B non-empty and either is infinite, A × B is infinite.</li>
<li>A × B and B × A are <b>equivalent</b> sets: n(A × B) = n(B × A).</li></ol>
</div>
<div>@@AXB@@<p style="text-align:center;font-size:.9em">A = {1, 2, 3}, B = {a, b}: n(A × B) = 3 × 2 = 6<br>A × B = {(1, a), (1, b), (2, a), (2, b), (3, a), (3, b)}</p></div>
</div>
<div class="two">
<div class="ex"><div class="q">(Ex 3) A = {a, b, c}, B = {1, 2}. Find A × B and B × A. Equal?</div><div class="sol">A × B = {(a, 1), (a, 2), (b, 1), (b, 2), (c, 1), (c, 2)}<br>B × A = {(1, a), (2, a), (1, b), (2, b), (1, c), (2, c)}<br>(a, 1) ∈ A × B but (a, 1) ∉ B × A ⇒ <span class="ans">A × B ≠ B × A</span></div></div>
<div class="ex"><div class="q">(Ex 4) A = {2, 3}, B = {4, 5}. Find A × B, B × A, n(A × B), number of subsets of A × B.</div><div class="sol">A × B = {(2, 4), (2, 5), (3, 4), (3, 5)}; B × A = {(4, 2), (4, 3), (5, 2), (5, 3)}; n(A × B) = 2 × 2 = 4; subsets = 2<sup>4</sup> = <span class="ans">16</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">(Ex 5) A × B = {(a, x), (a, y), (b, x), (b, y)}. Find A and B.</div><div class="sol">A = set of first elements, B = set of second elements. <span class="ans">A = {a, b}, B = {x, y}</span></div></div>
<div class="ex"><div class="q">(Ex 6) (−1, 1), (2, 3), (1, 0), (2, 1) are some elements of A × B. Find A, B and the remaining elements.</div><div class="sol">A = {−1, 1, 2}, B = {0, 1, 3} ⇒ n(A × B) = 9; 4 given, so <b>5 remaining</b>: <span class="ans">(−1, 0), (−1, 3), (1, 1), (1, 3), (2, 0)</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">B × A = {(a, 1), (a, 5), (b, 1), (b, 5)}. Then? (a) A = {1, 5}, B = {a, b} (b) A = {a, b}, B = {1, 5} (c) … (d) …</div><div class="sol">First elements belong to B, second to A (the order is B × A!). <span class="ans">(a) A = {1, 5}, B = {a, b}</span></div></div>
<div class="ex"><div class="q">A = {1, 2, 3}, B = {2, 3, 4}. (A × B) ∩ (B × A) = ?</div><div class="sol">A pair (x, y) lies in both only if x, y ∈ A ∩ B = {2, 3}: (A × B) ∩ (B × A) = (A ∩ B) × (A ∩ B) = <span class="ans">{(2, 2), (2, 3), (3, 2), (3, 3)}</span> (d)</div></div>
</div>
<div class="two">@@LAT@@<div class="tip"><h4>💡 Writing A × B without missing pairs</h4>Fix the first element and run through all of B, then move to the next element of A ("odometer" method). Count check: you must get n(A) × n(B) pairs. To find A and B from A × B: <b>A = all first entries, B = all second entries</b>.</div></div>

<h3 class="sh">5.3 Relations</h3>
<p>A = {a, b, c}, B = {apple, apricot, banana, custard apple, mango}: A × B has 3 × 5 = 15 pairs. Pick only the pairs that satisfy a rule — "a is the first letter of the name of fruit b":
<span class="f">R = {(a, apple), (a, apricot), (b, banana), (c, custard apple)}</span>. R is a <b>relation from A to B</b> — a <b>subset of A × B</b>.</p>
<div class="two">@@FRUIT@@
<div class="def"><div class="dt">Definition 1 — Relation</div>A relation R from a non-empty set A to a non-empty set B is a <b>subset of A × B</b>. If (a, b) ∈ R, b is the <b>image</b> of a, and a is <b>R-related</b> to b: we write <span class="f">a R b</span>.<br>A relation from A to itself is a <b>relation on A</b> (relation in A).</div></div>
<div class="lbl">Representation of a relation</div>
<table><tr><th>Form</th><th>How</th><th>Example</th></tr>
<tr><td>1. Roster (set of ordered pairs)</td><td>list every pair (x, y) with x related to y</td><td>{(2, 4), (3, 9), (5, 25), (7, 49), (11, 121)}</td></tr>
<tr><td>2. Set-builder</td><td>give the rule/property</td><td>{(x, x<sup>2</sup>) : x is a prime less than 12}</td></tr>
<tr><td>3. Arrow diagram</td><td>draw arrows from elements of A to related elements of B</td><td>see figures</td></tr></table>
<div class="def"><div class="dt">Definitions 2 &amp; 3 — Domain, Range, Co-domain</div>
<b>Domain</b> = set of all <b>first</b> elements of the pairs in R (⊆ A).<br><b>Range</b> = set of all <b>second</b> elements of the pairs in R (the images).<br><b>Co-domain</b> = the <b>whole set B</b>. Always <span class="f">Range ⊆ Co-domain</span>.</div>
<div class="two">
<div class="ex"><div class="q">(Ex 7) A = {1, 2, 3, 4, 5, 6}, R = {(x, y) : x &gt; y} on A. (i) roster form (ii) arrow diagram (iii) domain, range, co-domain.</div><div class="sol">(i) R = {(2, 1), (3, 1), (3, 2), (4, 1), (4, 2), (4, 3), (5, 1), (5, 2), (5, 3), (5, 4), (6, 1), (6, 2), (6, 3), (6, 4), (6, 5)} (15 pairs)<br>(iii) Domain = {2, 3, 4, 5, 6} (1 is not greater than anything); Range = {1, 2, 3, 4, 5} (6 is not less than any element, so it is never an image); <span class="ans">Co-domain = A = {1, 2, 3, 4, 5, 6}</span></div></div>
@@GT@@</div>

<h4 class="ssh">Number of relations</h4>
<div class="fbig">n(A) = p, n(B) = q ⇒ n(A × B) = pq ⇒ number of relations from A to B = 2<sup>pq</sup></div>
<p>(Every subset of A × B — including ∅ and A × B itself — is a relation.)</p>
<div class="three">
<div class="ex"><div class="q">(Ex 8) n(A) = 3. Relations from A to itself?</div><div class="sol">n(A × A) = 9 ⇒ 2<sup>9</sup> = <span class="ans">512</span></div></div>
<div class="ex"><div class="q">A = {1, 2}, B = {3, 4, 5}. Number of relations from A to B?</div><div class="sol">n(A × B) = 6 ⇒ 2<sup>6</sup> = <span class="ans">64 (b)</span></div></div>
<div class="ex"><div class="q">n(A) = 3, n(B) = 4. n(A × B)? If relations = 4096?</div><div class="sol">n(A × B) = <span class="ans">12</span>; check 2<sup>12</sup> = 4096 ✓</div></div>
</div>
<div class="ex"><div class="q">(Ex 9) A = {2, 5, 7}, B = {3, 8}. Which are relations from A to B? R<sub>1</sub> = {(2, 3), (5, 8), (7, 3)}; R<sub>2</sub> = {(2, 3), (5, 3), (7, 8), (7, 7)}; R<sub>3</sub> = {(5, 8), (2, 8), (2, 3)}; R<sub>4</sub> = {(2, 3), (3, 8), (5, 8)}.</div><div class="sol">A × B = {(2, 3), (2, 8), (5, 3), (5, 8), (7, 3), (7, 8)}.<br>R<sub>1</sub> ⊂ A × B ⇒ relation ✓. R<sub>2</sub>: (7, 7) ∉ A × B (7 ∉ B) ⇒ not a relation. R<sub>3</sub> ⊂ A × B ⇒ relation ✓. R<sub>4</sub>: (3, 8) ∉ A × B (3 ∉ A) ⇒ not a relation. <span class="ans">R<sub>1</sub>, R<sub>3</sub> are relations</span><br><small>(The book's reason for R<sub>4</sub> repeats "(7, 7)"; the offending pair is actually (3, 8).)</small></div></div>

<h3 class="sh">5.4 Types of Relations</h3>
<div class="two">
<div class="def"><div class="dt">Definition 4 — Empty (void) relation</div>No element of A is related to any element of A: <span class="f">R = ∅ ⊂ A × A</span>.<br><b>Ex:</b> A = N, R = {(x, y) : x/y &lt; 0}. Natural numbers are positive, so x/y is never negative ⇒ R = ∅ (empty relation).</div>
<div class="def"><div class="dt">Definition 5 — Universal relation</div>Every element of A is related to every element of A: <span class="f">R = A × A</span>.<br><b>Ex:</b> A = {1, 2, 3, 4, 5}, R = {(x, y) : x + y ∈ N}: the sum of two naturals is always natural ⇒ all 25 pairs ⇒ R = A × A (universal).</div>
</div>
<div class="ex"><div class="q">R on A = {1, 2, 3, 4, 5, 6} defined by {(a, b) : a − b ∈ Z}. Domain and range?</div><div class="sol">a − b is always an integer ⇒ R = A × A (universal relation, 36 pairs). <span class="ans">Domain = Range = {1, 2, 3, 4, 5, 6}</span></div></div>
<div class="card t6"><h3>Looking ahead (named in the chapter introduction; used in Case study 9)</h3>For a relation R on A: <b>reflexive</b> if (a, a) ∈ R for every a ∈ A; <b>symmetric</b> if (a, b) ∈ R ⇒ (b, a) ∈ R; <b>transitive</b> if (a, b) ∈ R and (b, c) ∈ R ⇒ (a, c) ∈ R.</div>

<h3 class="sh">Practice — every question type in the book</h3>
<div class="two">
<div><div class="ex"><div class="q">A = {1, 2, 3, 6}, B = {2, 4, 8}. R = {(x, y) : x − y is odd, x ∈ A, y ∈ B}. Roster form and arrow diagram.</div><div class="sol">B has only even numbers, so x must be odd: x ∈ {1, 3}. <span class="ans">R = {(1, 2), (1, 4), (1, 8), (3, 2), (3, 4), (3, 8)}</span></div></div>@@ODD@@</div>
<div><div class="ex"><div class="q">The arrow diagram (7→4, 8→5, 9→6; B = {4, 5, 6, 7}): write R in set-builder and roster form; domain and range.</div><div class="sol">Each image is 3 less: <span class="f">R = {(x, y) : y = x − 3, x ∈ A, y ∈ B}</span> = {(7, 4), (8, 5), (9, 6)}. <span class="ans">Domain {7, 8, 9}, Range {4, 5, 6}</span> (co-domain {4, 5, 6, 7})</div></div>@@M3@@</div>
</div>
<div class="two">
<div class="ex"><div class="q">A = {1, 2, 3, 4, 5, 8}; R = {(x, y) : x divides y} on A. Roster form, domain, co-domain, range.</div><div class="sol">R = {(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 8), (2, 2), (2, 4), (2, 8), (3, 3), (4, 4), (4, 8), (5, 5), (8, 8)} (14 pairs). <span class="ans">Domain = Range = Co-domain = {1, 2, 3, 4, 5, 8}</span> (every number divides itself)</div></div>
<div class="ex"><div class="q">R = {(x, y) : y = x + 7, x ∈ N, x &lt; 5} (book: "x is a natural number less [than 5]"). Roster form; R = {(x, x<sup>2</sup>) : x prime &lt; 12}.</div><div class="sol"><span class="ans">{(1, 8), (2, 9), (3, 10), (4, 11)}</span>; <span class="ans">{(2, 4), (3, 9), (5, 25), (7, 49), (11, 121)}</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">R on A = {1, 2, 3, 4}: R = {(a, b) : a − b is even}. Number of elements?</div><div class="sol">a, b of the same parity: odd {1, 3} → 2 × 2 = 4 pairs, even {2, 4} → 4 pairs. <span class="ans">8 (b)</span></div></div>
<div class="ex"><div class="q">A = {1, 2, …, 16}; R = {(x, y) : 4x − y = 0}. Domain, co-domain, range.</div><div class="sol">y = 4x ≤ 16 ⇒ x = 1, 2, 3, 4: R = {(1, 4), (2, 8), (3, 12), (4, 16)}. <span class="ans">Domain {1, 2, 3, 4}; Co-domain A; Range {4, 8, 12, 16}</span></div></div>
</div>
<div class="ex"><div class="q">R on Z: R = {(x, y) : x<sup>2</sup> = y<sup>2</sup>}. Roster form, domain and range.</div><div class="sol">x<sup>2</sup> = y<sup>2</sup> ⇔ y = x or y = −x. R = {…, (−2, −2), (−2, 2), (−1, −1), (−1, 1), (0, 0), (1, −1), (1, 1), (2, −2), (2, 2), …} = {(x, x), (x, −x) : x ∈ Z}. <span class="ans">Domain = Range = Z</span><br><small>(Book key writes only {(x, −x) : x ∈ Z}; pairs (x, x) also belong to R.)</small></div></div>
<div class="ex"><div class="q">(Case study 9 — Indian Railways) Times a, b ∈ Q are "synchronized" if a − b ∈ Z: R = {(a, b) : a, b ∈ Q, a − b ∈ Z}. (i) Does (a, b) ∈ R ⇒ (b, a) ∈ R? (ii) Do (a, b), (b, c) ∈ R ⇒ (a, c) ∈ R?</div><div class="sol">(i) a − b = k ∈ Z ⇒ b − a = −k ∈ Z ⇒ <span class="ans">Yes</span> (symmetric). (ii) a − b = k, b − c = m (integers) ⇒ a − c = (a − b) + (b − c) = k + m ∈ Z ⇒ <span class="ans">Yes</span> (transitive).</div></div>
<div class="ex"><div class="q">(Case study 10 — Smart city) Zones R, A, S, H, U; Route = {(R, A), (R, S), (A, H), (S, H), (S, U), (H, U), (U, R)}; B = {R, A, S}, C = {H, U}. (i) domain &amp; range of Route (ii) n(B × C) (iii) B × C and how many are already routes (iv) B × C routes not yet available.</div><div class="sol">(i) first entries R, A, S, H, U; second entries A, S, H, U, R ⇒ <span class="ans">Domain = Range = {R, A, S, H, U}</span><br>(ii) 3 × 2 = <span class="ans">6</span><br>(iii) B × C = {(R, H), (R, U), (A, H), (A, U), (S, H), (S, U)}; already in Route: (A, H), (S, H), (S, U) ⇒ <span class="ans">3</span><br>(iv) missing: <span class="ans">(R, H), (R, U), (A, U)</span> — the 3 new routes to add.</div></div>
<table><tr><th style="width:62%">Assertion (A) – Reason (R)</th><th>Answer</th></tr>
<tr><td>A: A = {1, 2}, B = {3, 4} ⇒ number of relations from A to B is 16. R: number of relations = 2<sup>n</sup>, n = n(A × B).</td><td><b>(a)</b> n(A × B) = 4, 2<sup>4</sup> = 16; R explains A</td></tr>
<tr><td>A: for finite non-empty A, B, n(A × B) = n(B × A). R: A × B = B × A for any A, B.</td><td><b>(c)</b> A true (pq = qp); R false</td></tr>
<tr><td>A: R = {(1, 2), (2, 3)} on {1, 2, 3} has domain {1, 2} and range {1, 2, 3}. R: domain = first elements, range = second elements.</td><td><b>(d)</b> range is {2, 3}, so A is false; R true</td></tr></table>
<div class="trap"><h4>🪤 Common mistakes</h4><ul>
<li>Writing pairs of A × B in the wrong order, or giving B × A when A × B is asked.</li>
<li>Range ≠ co-domain: range has only the images actually used; co-domain is the whole second set.</li>
<li>Number of relations is 2<sup>pq</sup>, <b>not</b> pq (that is n(A × B)) and not 2<sup>p+q</sup>.</li>
<li>Repeating elements when reading off A and B from A × B — list each once.</li>
<li>(a, b) = (c, d) needs <b>both</b> a = c and b = d; give all solutions (y = 3 or −2).</li></ul></div>
<div class="memo"><h4>🧠 Remember</h4><span class="big">DOMAIN = FIRSTS · RANGE = SECONDS · CO-DOMAIN = WHOLE B</span><br>Relations count: "two to the power (p times q)" — <b>2<sup>pq</sup></b>.</div>
<div class="tip"><h4>💡 Exam tip</h4>For a relation question write: (1) A × B or the rule, (2) the roster form, (3) domain, range, co-domain on separate lines. Draw arrow diagrams with two ovals, elements in a column and one arrow per ordered pair — marks are given for each part.</div>
<div class="check"><h4>✅ Self-check</h4><ol>
<li>(x + 1, 3) = (5, y − 2). x, y? <span class="a">→ x = 4, y = 5</span></li>
<li>n(A) = 4, n(B) = 3. n(A × B) and number of relations from A to B? <span class="a">→ 12; 2<sup>12</sup> = 4096</span></li>
<li>A = {x, y}, B = {1}. Write A × B and B × A. <span class="a">→ {(x, 1), (y, 1)}; {(1, x), (1, y)}</span></li>
<li>If A × B = {(p, q), (p, r), (m, q), (m, r)}, find A, B. <span class="a">→ {p, m}, {q, r}</span></li>
<li>A = {1, 2, 3}, R = {(x, y) : y = 2x} on A. R, domain, range? <span class="a">→ {(1, 2)}; {1}; {2}</span></li>
<li>Is ∅ a relation from A to B? <span class="a">→ Yes, ∅ ⊂ A × B (empty relation)</span></li>
<li>A × B = ∅ when? <span class="a">→ A = ∅ or B = ∅</span></li>
<li>n(A × A) = 9 and (−1, 0), (0, 1) ∈ A × A. Find A. <span class="a">→ {−1, 0, 1}</span></li></ol></div>
<div class="card"><h3>Formula &amp; key-points recap</h3><div class="fgrid">
<span class="f">(a, b) = (c, d) ⇔ a = c, b = d</span><span class="f">A × B = {(a, b) : a ∈ A, b ∈ B}</span>
<span class="f">n(A × B) = n(A) · n(B) = pq</span><span class="f">n(A × B × C) = n(A) n(B) n(C)</span>
<span class="f">A × B ≠ B × A (unless A = B)</span><span class="f">A × B = ∅ ⇔ A = ∅ or B = ∅</span>
<span class="f">Relation R ⊆ A × B; a R b ⇔ (a, b) ∈ R</span><span class="f">No. of relations A→B = 2<sup>pq</sup></span>
<span class="f">Domain = {a : (a, b) ∈ R}</span><span class="f">Range = {b : (a, b) ∈ R} ⊆ Co-domain = B</span>
<span class="f">Empty relation: R = ∅</span><span class="f">Universal relation: R = A × A</span></div></div>
</section>
'''
for k, v in {'@@AXB@@': FIG['axb'], '@@LAT@@': FIG['lat'], '@@FRUIT@@': FIG['fruitR'], '@@GT@@': FIG['gt'], '@@ODD@@': FIG['odd'], '@@M3@@': FIG['m3']}.items():
    detail = detail.replace(k, v)
assert '@@' not in detail
open(OUT + 'ch05_detail.html', 'w').write(detail)

cheat = HEAD + '''<div class="cols">
<div class="card"><h3>Ordered pair</h3>(a, b): order matters; (a, b) ≠ (b, a) unless a = b.<br><span class="f">(a, b) = (c, d) ⇔ a = c and b = d</span><br>
(x<sup>2</sup> − 4x, y<sup>2</sup> − y) = (−4, 6) ⇒ x = 2, y = 3 or −2.<br>(a, b) is not the interval (a, b) and not the set {a, b}.</div>
<div class="card t7"><h3>Cartesian product</h3><span class="f">A × B = {(a, b) : a ∈ A, b ∈ B}</span><ul>
<li><b>n(A × B) = n(A) × n(B)</b>; n(A × B × C) = n(A)n(B)n(C) (ordered triplets)</li>
<li>A × B ≠ B × A in general (equal only if A = B); but n(A × B) = n(B × A) (equivalent sets)</li>
<li>A × B = ∅ if A or B is ∅; infinite if one is infinite</li>
<li>From A × B: A = firsts, B = seconds. Given part of A × B with n = 9 ⇒ find missing pairs.</li>
<li>(A × B) ∩ (B × A) = (A ∩ B) × (A ∩ B)</li></ul>
A = {1, 2, 3}, B = {a, b}: A × B = {(1,a), (1,b), (2,a), (2,b), (3,a), (3,b)}</div>
<div class="card t6"><h3>Relation</h3>A relation R from A to B is a <b>subset of A × B</b>; (a, b) ∈ R ⇔ <span class="f">a R b</span>, b = image of a. Relation from A to A = relation on A.<br>
<b>Forms</b>: roster (pairs) · set-builder (rule) · arrow diagram.
<table><tr><td><b>Domain</b></td><td>set of first elements of R</td></tr><tr><td><b>Range</b></td><td>set of second elements (images)</td></tr><tr><td><b>Co-domain</b></td><td>whole set B; Range ⊆ Co-domain</td></tr></table></div>
@@ARR@@
<div class="card t4"><h3>Number of relations</h3><div class="fbig">n(A) = p, n(B) = q ⇒ 2<sup>pq</sup> relations</div>
n(A) = 3 on itself ⇒ 2<sup>9</sup> = 512 · {1, 2}→{3, 4, 5} ⇒ 2<sup>6</sup> = 64 · 4096 relations ⇒ n(A × B) = 12.<br>Number of subsets of A × B = 2<sup>n(A×B)</sup> (e.g. 2<sup>4</sup> = 16).</div>
<div class="card t3"><h3>Types</h3><b>Empty</b>: R = ∅ (e.g. x/y &lt; 0 on N).<br><b>Universal</b>: R = A × A (e.g. x + y ∈ N on {1, …, 5}; a − b ∈ Z).<br>
<i>Also met:</i> symmetric (a R b ⇒ b R a), transitive (a R b, b R c ⇒ a R c) — e.g. a − b ∈ Z on Q is both.</div>
<div class="card t5"><h3>Checking "is R a relation from A to B?"</h3>Every pair must have first ∈ A and second ∈ B. A = {2, 5, 7}, B = {3, 8}: {(2, 3), (5, 3), (7, 8), (7, 7)} ✗ since 7 ∉ B; {(2, 3), (3, 8), (5, 8)} ✗ since 3 ∉ A.</div>
<div class="trap"><h4>🪤 Traps</h4><ul><li>B × A ≠ A × B — read the order (B × A = {(a, 1), …} ⇒ B = {a, b}).</li><li>Relations = 2<sup>pq</sup>, not pq.</li><li>Range ≠ co-domain.</li><li>x<sup>2</sup> = y<sup>2</sup> on Z gives both (x, x) and (x, −x).</li></ul></div>
<div class="memo"><h4>🧠 Memory hook</h4><span class="big">FIRSTS → Domain · SECONDS → Range</span><br>"Two to the pq" for counting relations.</div>
</div></section>
'''
cheat = cheat.replace('@@ARR@@', '<div class="card t2"><h3>Arrow diagram</h3>' + fig(arrow_diag(['1', '2', '3', '6'], ['2', '4', '8'], [(x, y) for x in ['1', '3'] for y in ['2', '4', '8']], w=200, rname='x − y odd'), 'Domain {1, 3}, Range {2, 4, 8}, Co-domain {2, 4, 8}') + '</div>')
open(OUT + 'ch05_cheat.html', 'w').write(cheat)

quick = '''<div class="qchap t2"><h3><span class="n">Ch 5</span>Relations</h3>
<div class="fgrid"><span class="f">(a, b) = (c, d) ⇔ a = c, b = d</span><span class="f">A × B = {(a, b) : a ∈ A, b ∈ B}</span>
<span class="f">n(A × B) = n(A)·n(B) = pq</span><span class="f">No. of relations A→B = 2<sup>pq</sup></span>
<span class="f">A × B ≠ B × A (= only if A = B)</span><span class="f">A × B = ∅ ⇔ A = ∅ or B = ∅</span></div>
<ul><li>Relation R ⊆ A × B; a R b ⇔ (a, b) ∈ R. Forms: roster, set-builder, arrow diagram.</li>
<li><b>Domain</b> = firsts · <b>Range</b> = seconds (images) · <b>Co-domain</b> = B; Range ⊆ Co-domain.</li>
<li>Empty relation R = ∅; universal relation R = A × A. (A × B) ∩ (B × A) = (A∩B) × (A∩B). A × B × C: ordered triplets, n = n(A)n(B)n(C).</li></ul></div>
'''
open(OUT + 'ch05_quick.html', 'w').write(quick)
print('ok')
