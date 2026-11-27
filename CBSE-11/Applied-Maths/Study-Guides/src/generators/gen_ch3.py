import sys, itertools
sys.path.insert(0, '/tmp/claude-0/-home-claude/385d873e-0034-523c-b9dc-6b09f673aca8/scratchpad')
import svgh
from svgh import fig, venn2, FONT, ROSE, BLUE
svgh._id = itertools.count(300)
OUT = '/home/claude/am/frag/'

HEAD = lambda sub: f'''<section class="chap t2">
<div class="chead"><div><div class="cnum">Chapter 3 · Unit II Algebra</div><h2>Mathematical Logic</h2>
<div class="sub">{sub}</div></div><div class="cmeta">Unit II · 18 marks</div></div>
'''


def box(x, y, t, w=78, col='#2563eb'):
    return (f'<rect x="{x-w/2}" y="{y-10}" width="{w}" height="20" rx="6" fill="{col}" fill-opacity=".12" stroke="{col}"/>'
            f'<text x="{x}" y="{y+3.5}" font-size="9.5" text-anchor="middle" fill="#111">{t}</text>')


def line(x1, y1, x2, y2, dash=False):
    d = ' stroke-dasharray="3,2"' if dash else ''
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#555" stroke-width="1.2"{d}/>'


def tree1():
    s = [f'<svg width="300" height="118" viewBox="0 0 300 118" {FONT}>']
    s.append('<text x="4" y="22" font-size="8.5" fill="#888">Gen 1</text><text x="4" y="62" font-size="8.5" fill="#888">Gen 2</text><text x="4" y="102" font-size="8.5" fill="#888">Gen 3</text>')
    s.append(line(150, 28, 150, 42) + line(100, 42, 200, 42) + line(100, 42, 100, 50) + line(200, 42, 200, 50) + line(100, 70, 100, 90))
    s.append(box(150, 18, "Arun's mother (F)", 108, ROSE))
    s.append(box(100, 60, 'Daughter (F)', 84, ROSE) + box(200, 60, 'Arun (M)', 70))
    s.append(box(100, 100, 'Ishika (F)', 70, ROSE))
    s.append(f'<text x="200" y="88" font-size="9" text-anchor="middle" fill="{ROSE}" font-weight="700">uncle of Ishika</text>')
    s.append('</svg>')
    return ''.join(s)


def tree2():
    s = [f'<svg width="300" height="118" viewBox="0 0 300 118" {FONT}>']
    s.append('<text x="4" y="22" font-size="8.5" fill="#888">Gen 1</text><text x="4" y="62" font-size="8.5" fill="#888">Gen 2</text><text x="4" y="102" font-size="8.5" fill="#888">Gen 3</text>')
    s.append(line(150, 28, 150, 42) + line(100, 42, 200, 42) + line(100, 42, 100, 50) + line(200, 42, 200, 50) + line(200, 70, 200, 90))
    s.append(box(150, 18, 'The man (M)', 84))
    s.append(box(100, 60, 'his son (M)', 78) + box(200, 60, 'Akshay (M)', 74))
    s.append(box(200, 100, "Akshay's son (M)", 100))
    s.append(f'<text x="100" y="88" font-size="9" text-anchor="middle" fill="{ROSE}" font-weight="700">uncle of Akshay\'s son</text>')
    s.append('</svg>')
    return ''.join(s)


def syl_fig():
    s = [f'<svg width="230" height="104" viewBox="0 0 230 104" {FONT}>']
    s.append(f'<circle cx="140" cy="52" r="46" fill="#059669" fill-opacity=".10" stroke="#059669" stroke-width="1.6"/>')
    s.append(f'<circle cx="140" cy="58" r="24" fill="{BLUE}" fill-opacity=".15" stroke="{BLUE}" stroke-width="1.6"/>')
    s.append(f'<circle cx="68" cy="58" r="40" fill="{ROSE}" fill-opacity=".12" stroke="{ROSE}" stroke-width="1.6"/>')
    s.append(f'<text x="40" y="60" font-size="10" font-weight="700" fill="{ROSE}">Goats</text>')
    s.append(f'<text x="148" y="62" font-size="9.5" font-weight="700" text-anchor="middle" fill="{BLUE}">Veg.</text>')
    s.append(f'<text x="176" y="13" font-size="10" font-weight="700" fill="#059669">Blessed</text>')
    s.append('</svg>')
    return ''.join(s)


def prop_figs():
    def two(kind, cap):
        s = [f'<svg width="108" height="70" viewBox="0 0 108 70" {FONT}>']
        if kind == 'all':
            s.append(f'<circle cx="54" cy="35" r="30" fill="{BLUE}" fill-opacity=".12" stroke="{BLUE}" stroke-width="1.5"/>')
            s.append(f'<circle cx="48" cy="40" r="14" fill="{ROSE}" fill-opacity=".2" stroke="{ROSE}" stroke-width="1.5"/>')
            s.append(f'<text x="48" y="44" font-size="10" font-weight="700" text-anchor="middle" fill="{ROSE}">A</text><text x="70" y="22" font-size="10" font-weight="700" fill="{BLUE}">B</text>')
        elif kind == 'no':
            s.append(f'<circle cx="28" cy="35" r="22" fill="{ROSE}" fill-opacity=".15" stroke="{ROSE}" stroke-width="1.5"/>')
            s.append(f'<circle cx="80" cy="35" r="22" fill="{BLUE}" fill-opacity=".12" stroke="{BLUE}" stroke-width="1.5"/>')
            s.append(f'<text x="28" y="39" font-size="10" font-weight="700" text-anchor="middle" fill="{ROSE}">A</text><text x="80" y="39" font-size="10" font-weight="700" text-anchor="middle" fill="{BLUE}">B</text>')
        else:
            s.append(f'<circle cx="40" cy="35" r="25" fill="{ROSE}" fill-opacity=".15" stroke="{ROSE}" stroke-width="1.5"/>')
            s.append(f'<circle cx="68" cy="35" r="25" fill="{BLUE}" fill-opacity=".12" stroke="{BLUE}" stroke-width="1.5"/>')
            s.append(f'<text x="28" y="39" font-size="10" font-weight="700" text-anchor="middle" fill="{ROSE}">A</text><text x="80" y="39" font-size="10" font-weight="700" text-anchor="middle" fill="{BLUE}">B</text>')
            if kind == 'somenot':
                s.append(f'<text x="28" y="54" font-size="8" text-anchor="middle" fill="#b91c1c">×here</text>')
            else:
                s.append(f'<text x="54" y="39" font-size="8" text-anchor="middle" fill="#047857">×</text>')
        s.append('</svg>')
        return fig(''.join(s), cap)
    return ('<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px">' + two('all', '<b>All</b> A are B') + two('no', '<b>No</b> A is B') +
            two('some', '<b>Some</b> A are B') + two('somenot', '<b>Some</b> A are <b>not</b> B') + '</div>')


def alpha_table():
    L = [chr(65 + i) for i in range(26)]
    rows = ''
    for half in (L[:13], L[13:]):
        rows += '<tr><th>Letter</th>' + ''.join(f'<th>{c}</th>' for c in half) + '</tr>'
        rows += '<tr><td><b>Position</b></td>' + ''.join(f'<td>{ord(c)-64}</td>' for c in half) + '</tr>'
        rows += '<tr><td><b>Reverse</b></td>' + ''.join(f'<td>{27-(ord(c)-64)}</td>' for c in half) + '</tr>'
    return f'<table class="c" style="font-size:.86em">{rows}</table>'


detail = HEAD('Odd Man Out · Syllogism · Blood Relations · Coding–Decoding') + '''
<div class="card"><h3>What this chapter is about (book's Learning Outcomes)</h3>
<ul><li>Identify and analyse <b>patterns</b> in numerical and letter sequences (Odd man out, Coding).</li>
<li>Apply <b>deductive reasoning</b> to draw valid conclusions from given premises (Syllogism).</li>
<li>Decode and interpret <b>relationships</b> — family relations and encrypted messages.</li>
<li>Demonstrate problem-solving strategies: break information into small parts, draw a diagram, test each option.</li></ul>
<div class="flow"><span class="step">3.1 Odd Man Out<br><small>find the unique item</small></span><span class="arr">·</span><span class="step">3.2 Syllogism<br><small>premises → conclusion</small></span><span class="arr">·</span><span class="step">3.3 Blood Relation<br><small>family tree</small></span><span class="arr">·</span><span class="step">3.4 Coding–Decoding<br><small>crack the rule</small></span></div>
<p style="font-size:.9em;color:#5b6075">Note: in this edition, Chapter 3 "Mathematical Logic" is entirely <b>logical reasoning</b> (the four topics above) — there are no truth tables/connectives in the book's chapter. Questions are mostly MCQs.</p></div>

<h3 class="sh">3.1 Odd Man Out (Classification)</h3>
<div class="def"><div class="dt">Idea</div>In an odd-man-out question, <b>all items except one</b> follow a certain pattern / form a group. The item that is different and does <b>not</b> belong to the group is the answer. Such questions are called <span class="k">classification</span> — find the <b>common characteristic</b> of the group and the <b>distinguishing characteristic</b> of the odd one.</div>
<h4 class="ssh">Method</h4>
<div class="flow"><span class="step">1. Look at all options together</span><span class="arr">→</span><span class="step">2. Guess a common property</span><span class="arr">→</span><span class="step">3. Check it holds for all but ONE</span><span class="arr">→</span><span class="step">4. If two fail, try another property</span></div>
<h4 class="ssh">Patterns to test (checklist)</h4>
<table><tr><th style="width:22%">Item type</th><th>Properties to check</th></tr>
<tr><td><b>Words</b> (Type 1)</td><td>category (fruit / vegetable, bird / not bird), place (state capitals), use, gender, living / non-living, income vs investment</td></tr>
<tr><td><b>Pairs</b> (Type 2)</td><td>same relation inside every pair: male–female, worker–tool, animal–young one, country–capital, ratio of numbers</td></tr>
<tr><td><b>Numbers</b></td><td>even/odd, prime, perfect square/cube, divisibility (by 3, 9, 11 …), digit sum, ratio/difference inside a pair</td></tr>
<tr><td><b>Letters</b></td><td>vowels present?, alphabetical gaps (+1, +2), <b>opposite letters</b> (A↔Z, B↔Y: positions add to 27), order</td></tr>
<tr><td><b>Figures</b></td><td>count lines/sides, rotation, number of elements, symmetry</td></tr></table>

<div class="two">
<div class="ex"><div class="q">(Type 1, book) Which word is different? Mango, Apple, Potato, Cherry, Blackberry.</div><div class="sol">All except potato are fruits; potato is a vegetable. <span class="ans">(c) Potato</span></div></div>
<div class="ex"><div class="q">(Type 2, book) Choose the different pair: Cow–Buffalo, Cock–Hen, Horse–Mare, Dog–Bitch, Peacock–Peahen.</div><div class="sol">In each pair the 2nd is the feminine of the 1st — except Cow–Buffalo (two different animals). <span class="ans">(a)</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">Odd one: 3, 5, 11, 14, 17, 21.</div><div class="sol">All are odd numbers except 14 (even). <span class="ans">14 (c)</span></div></div>
<div class="ex"><div class="q">Odd one: Insurance, Provident Fund, Salary, Shares.</div><div class="sol">Insurance, PF, shares are <b>savings/investments</b>; salary is <b>income</b>. <span class="ans">(c) Salary</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">Odd one: 5720, 6710, 2640, 4270.</div><div class="sol">5720 = 11×520, 6710 = 11×610, 2640 = 11×240, but 4270 ÷ 11 is not an integer. <span class="ans">(d) 4270</span></div></div>
<div class="ex"><div class="q">Odd one: 16–18, 56–63, 96–108, 86–99.</div><div class="sol">16:18 = 56:63 = 96:108 = 8:9 (second = first × <span class="f">9/8</span>); 86 × 9/8 ≠ 99. <span class="ans">(d)</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">Odd one: ABYZ, CDWX, EFUV, GHTV.</div><div class="sol">Pairs of opposite letters: A–Z, B–Y; C–X, D–W; E–V, F–U. G↔T but H↔S, so GHTV breaks it (should be GHST). <span class="ans">(d)</span></div></div>
<div class="ex"><div class="q">Odd one: PQXZ, CQBN, ABDF, PRMN.</div><div class="sol">Only ABDF contains a vowel (A). <span class="ans">(c)</span><br>Also: Bird/Kite/Crow/Sparrow → <b>Bird</b> (others are birds); Bangalore/Nagpur/Bhopal/Ranchi → <b>Nagpur</b> (not a state capital).</div></div>
</div>
<div class="tip"><h4>💡 Exam tip</h4>If you find a property that splits the options 2–2, it is the wrong property — the correct one isolates exactly <b>one</b> option. For figures (book's CYP 3.1 Q3) count the vertical and horizontal lines in each figure.</div>

<h3 class="sh">3.2 Syllogism (Categorical Syllogism)</h3>
<div class="def"><div class="dt">Definition</div><b>Syllogism</b> (Greek <i>syllogismos</i> = "conclusion / inference") is a logical argument that uses <b>deductive reasoning</b> to reach a conclusion from two or more propositions assumed to be true. A categorical syllogism has <b>three parts</b>: <span class="pill">Major premise</span> <span class="pill">Minor premise</span> <span class="pill">Conclusion</span></div>
<table><tr><th>Term</th><th>Where it appears</th><th>Example 1</th><th>Example 2</th></tr>
<tr><td><b>Major term</b></td><td>in major premise = <b>predicate</b> of conclusion</td><td>mortal</td><td>die</td></tr>
<tr><td><b>Minor term</b></td><td>in minor premise = <b>subject</b> of conclusion</td><td>Indians</td><td>men</td></tr>
<tr><td><b>Middle term</b></td><td>common to both premises, <b>absent</b> from conclusion</td><td>humans</td><td>mortals</td></tr></table>
<div class="two">
<div class="card"><h3>Example 1 (book)</h3>Major premise: All humans are mortal.<br>Minor premise: All Indians are humans.<br>Conclusion: <b>All Indians are mortal.</b></div>
<div class="card"><h3>Example 2 (book)</h3>Major premise: All mortals die.<br>Minor premise: All men are mortal.<br>Conclusion: <b>All men die.</b></div>
</div>
<h4 class="ssh">The four kinds of statements and their Venn pictures</h4>
@@PROPS@@
<h4 class="ssh">How to answer (book's format)</h4>
<p>Treat both statements as <b>true</b> even if they disagree with known facts; ignore general knowledge. Then mark:
<span class="pill">A only I follows</span> <span class="pill">B only II follows</span> <span class="pill">C either I or II</span> <span class="pill">D neither</span> <span class="pill">E both</span> (some questions use (a)–(e) in the same order).</p>
<div class="flow"><span class="step">1. Draw the minimum Venn diagram for each statement</span><span class="arr">→</span><span class="step">2. Test each conclusion: is it true in EVERY possible diagram?</span><span class="arr">→</span><span class="step">3. Yes ⇒ follows; only sometimes ⇒ does not follow</span></div>
<table><tr><th>Useful rules</th><th>Result</th></tr>
<tr><td>Conversion: All A are B</td><td>⇒ <b>Some</b> B are A (not "All B are A")</td></tr>
<tr><td>Conversion: Some A are B / No A is B</td><td>⇒ Some B are A / No B is A</td></tr>
<tr><td>All A are B + All B are C</td><td>⇒ All A are C</td></tr>
<tr><td>Some A are B + All B are C</td><td>⇒ Some A are C</td></tr>
<tr><td>All A are B + No B is C</td><td>⇒ No A is C</td></tr>
<tr><td>Some A are B + No B is C</td><td>⇒ Some A are not C</td></tr>
<tr><td>All A are B + Some B are C; Some + Some</td><td>⇒ <b>no definite</b> conclusion</td></tr>
<tr><td>Conclusion says "can be / possibility"</td><td>follows if the situation is <b>possible</b> in some diagram</td></tr>
<tr><td>Two conclusions with same subject & predicate, one "Some … are", other "No …" (complementary pair)</td><td>neither definite ⇒ answer <b>either I or II</b></td></tr></table>
<div class="two">
<div class="ex"><div class="q">(Book Q1) Some goats are vegetarians. All vegetarians are blessed. I. Some goats are blessed. II. At least some blessed are vegetarians.</div><div class="sol">The goats inside "vegetarians" are inside "blessed" ⇒ I ✓. All veg are blessed ⇒ some blessed are veg (conversion) ⇒ II ✓. <span class="ans">E (both)</span>@@SYL@@</div></div>
<div class="ex"><div class="q">(Book Q2) Some pictures are beds. All beds are trees. I. Some pictures are trees. II. At least some trees are beds.</div><div class="sol">Same pattern as Q1: Some + All ⇒ Some (I ✓); All beds are trees ⇒ some trees are beds (II ✓). <span class="ans">E</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">Some actors are singers. All singers are dancers. I. Some actors are dancers. II. No singer is actor.</div><div class="sol">Some + All ⇒ Some actors are dancers (I ✓). II contradicts "some actors are singers". <span class="ans">(A) only I</span></div></div>
<div class="ex"><div class="q">All harmoniums are instruments. All instruments are flutes. I. All flutes are instruments. II. All harmoniums are flutes.</div><div class="sol">All + All ⇒ All harmoniums are flutes (II ✓). "All B are A" never follows from "All A are B" (I ✗). <span class="ans">(B) only II</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">Some mangoes are yellow. Some fruits are mangoes. I. Some mangoes are green. II. Fruits are yellow.</div><div class="sol">"green" is not even mentioned; Some + Some ⇒ no conclusion. <span class="ans">(D) neither</span></div></div>
<div class="ex"><div class="q">No bird is a mammal. All mammals are animals. I. No bird is an animal. II. No mammal is a bird.</div><div class="sol">Birds may still be animals (I ✗). "No bird is mammal" converts to "No mammal is bird" (II ✓). <span class="ans">(b) only II</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">All doctors are humans. Some humans are teachers. I. Some doctors can be teachers. II. Some teachers are doctors.</div><div class="sol">All + Some ⇒ no definite conclusion, so II ✗. But it is <b>possible</b> that doctors are teachers ⇒ I ✓. <span class="ans">(a) only I</span></div></div>
<div class="ex"><div class="q">All pencils are sticks. Some sticks are boxes. I. Some boxes are pencils. II. All pencils are boxes.</div><div class="sol">All + Some ⇒ no definite link between pencils and boxes. <span class="ans">(d) neither</span><br>Similarly: All books are papers, some papers are files ⇒ only "Some papers are books" (b).</div></div>
</div>
<div class="trap"><h4>🪤 Common mistakes</h4><ul>
<li>Reversing "All": All A are B does <b>not</b> give All B are A — only <b>Some</b> B are A.</li>
<li>Using real-world knowledge ("birds are animals") — the question says disregard known facts.</li>
<li>"Some + Some" or "All + Some (middle term in predicate)" gives <b>no</b> conclusion.</li>
<li>Book's practice Q12 (No pen is a marker; Some markers are erasers. I. Some erasers are pens. II. No pen is an eraser.): the key says (d); by the complementary-pair rule (I and II cannot both be false) the standard answer is <b>(c) either</b>. Write the reasoning if asked.</li></ul></div>

<h3 class="sh">3.3 Blood Relations</h3>
<div class="def"><div class="dt">Idea</div>Blood relations show relations among members of a family. From the given information find how two members are related. <b>Always draw a family tree</b>: each <b>generation on a different level</b>; mark M (male) / F (female). Only family information is used (no friends etc.).</div>
<table><tr><th>Relation</th><th>Name</th><th>Relation</th><th>Name</th></tr>
<tr><td>Father of father or mother</td><td>Grandfather</td><td>Son/Daughter of Uncle/Aunt</td><td>Cousin</td></tr>
<tr><td>Mother of father or mother</td><td>Grandmother</td><td>Brother/Sister of Husband/Wife</td><td>Brother-in-law / Sister-in-law</td></tr>
<tr><td>Brother of father</td><td>Uncle</td><td>Husband of sister</td><td>Brother-in-law</td></tr>
<tr><td>Sister of father</td><td>Aunt</td><td>Wife of brother</td><td>Sister-in-law</td></tr>
<tr><td>Father of Wife/Husband</td><td>Father-in-law</td><td>Son/Daughter of Brother/Sister</td><td>Nephew / Niece</td></tr>
<tr><td>Mother of Wife/Husband</td><td>Mother-in-law</td><td>Brother/Sister of mother</td><td>Maternal uncle / Maternal aunt</td></tr></table>
<p style="font-size:.9em">(Book's note: these are English usages; e.g. Hindi uses different words for uncle.)</p>
<div class="two">
<div><div class="ex"><div class="q">(Ex 1) Arun said, "Ishika is the daughter of my mother's daughter." How is Arun related to Ishika?</div><div class="sol">Mother's daughter = Arun's sister; her daughter = Arun's niece. <span class="ans">Arun is Ishika's uncle (maternal uncle).</span></div></div>@@TREE1@@</div>
<div><div class="ex"><div class="q">(Ex 2) Pointing to a man, Akshay said, "His son is my son's uncle." How is the man related to Akshay?</div><div class="sol">My son's uncle = my brother; his father = my father. <span class="ans">The man is Akshay's father.</span></div></div>@@TREE2@@</div>
</div>
<div class="two">
<div class="ex"><div class="q">A man says of a lady in a picture: "She is my nephew's maternal grandmother." How is the lady related to the man's sister (who has no other sister)?</div><div class="sol">Nephew = son of the man's only sister; his maternal grandmother = the sister's mother. <span class="ans">(c) Mother</span></div></div>
<div class="ex"><div class="q">Meenakshi is Kirti's sister. Kaavya is Kirti's mother. Dipesh is Kaavya's father. How is Meenakshi related to Dipesh?</div><div class="sol">Meenakshi (F) → mother Kaavya → her father Dipesh: two generations up. <span class="ans">(d) Granddaughter</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">P+Q: P is brother of Q; R−S: R is father of S; S/T: S is sister of T; T×U: T is mother of U. Which means O is mother of N? (a) L+M/N−O (b) L−M×O/P (c) N/M×L/O (d) M+L/O×N</div><div class="sol">(d): M brother of L, L sister of O, <b>O × N ⇒ O is mother of N</b> ✓. <span class="ans">(d)</span></div></div>
<div class="ex"><div class="q">Introducing a woman, a man said, "Her husband is the only son of my father." Relation of woman to man?</div><div class="sol">Only son of my father = the man himself ⇒ her husband is the man. <span class="ans">(c) Wife</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">Pointing to a person, a man said to a woman, "His father is the son of my mother's only son." How is the man related to the person?</div><div class="sol">My mother's only son = me. His father = my son ⇒ the person is my grandson. <span class="ans">(d) Grandfather</span></div></div>
<div class="ex"><div class="q">A and B are brothers. M is father of A and brother of S. F is sister of B, K is mother of S. Relation between B and K?</div><div class="sol">K is mother of S and (S, M brothers) ⇒ K is mother of M too; M is B's father ⇒ K is B's grandmother. <span class="ans">(b) Grandson &amp; Grandmother</span></div></div>
</div>
<div class="ex"><div class="q">A, B, C, D, E, F, G: four adults, three children (F, G boys). A and D are brothers; E (doctor) is married to one brother and has two children; B is married to D and G is their child. Who is C?</div><div class="sol">Adults: A, D (brothers), B (D's wife), E ⇒ E is A's wife. Children F, G, C; G is child of B–D, so E's two children are F and C. F, G are the only boys ⇒ C is a girl. <span class="ans">(c) E's daughter</span></div></div>
<div class="memo"><h4>🧠 Tree symbols</h4><span class="big">□ male · ○ female · ═ couple · │ parent-child · ── siblings</span><br>Start from the person who speaks ("my…"), move one relation at a time, and write the gender of every person you meet.</div>
<div class="trap"><h4>🪤 Common mistakes</h4><ul><li>Gender cannot always be fixed ("Kirti's sister" fixes Meenakshi as female; "child" does not) — do not assume.</li><li>"Only son of my father/mother" = the speaker himself (if male).</li><li>Answer from the <b>asked</b> person's side: "How is A related to B" ⇒ A is B's ___.</li></ul></div>

<h3 class="sh">3.4 Coding – Decoding</h3>
<div class="def"><div class="dt">Definition</div><b>Coding</b> = encrypting a word or number into a code using a set of rules. <b>Decoding</b> = getting back the original from the code. Applications: data management, security, computing. The task is to <b>find the rule</b> and apply it.</div>
<h4 class="ssh">Alphabet positions (must know)</h4>
@@ALPHA@@
<div class="memo"><h4>🧠 Remember positions fast</h4><span class="big">E J O T Y = 5 10 15 20 25</span> · Reverse position = <span class="f">27 − position</span> · Opposite letters add to 27: A–Z, B–Y, C–X, D–W, E–V, F–U, G–T, H–S, I–R, J–Q, K–P, L–O, M–N.</div>
<table><tr><th>Type</th><th>Rule examples</th></tr>
<tr><td><b>1. Letters</b></td><td>each letter shifted (+1, −1, +2 …); letters rearranged (alphabetical order, reversed)</td></tr>
<tr><td><b>2. Numbers</b></td><td>letter ↔ its position (A=1) or reverse position (A=26); code = sum / product of positions</td></tr>
<tr><td><b>3. Symbols</b></td><td>each letter replaced by a fixed symbol — match letters common to two words</td></tr>
<tr><td><b>Sentence (word) codes</b></td><td>compare two sentences; the common word ↔ the common code word</td></tr></table>
<div class="two">
<div class="ex"><div class="q">(Ex 3) If DPT is EQU, what is TRY?</div><div class="sol">Each letter +1: D→E, P→Q, T→U. TRY → T+1, R+1, Y+1. <span class="ans">USZ</span></div></div>
<div class="ex"><div class="q">(Ex 4) BLOWN is coded BLNOW. RIGHT = ? (a) HIRGT (b) SJHIU (c) GHIRT (d) THIGR</div><div class="sol">Letters of BLOWN arranged in alphabetical order. RIGHT → G H I R T. <span class="ans">(c) GHIRT</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">(Ex 5) PAC is coded 61. NEP = ? (a) 40 (b) 66 (c) 80 (d) 46</div><div class="sol">Reverse positions: P=11, A=26, C=24; 11+26+24 = 61. NEP: N=13, E=22, P=11 ⇒ 13+22+11. <span class="ans">(d) 46</span></div></div>
<div class="ex"><div class="q">(Ex 6) MADAM = *?#?* and DOOM = #%%*. LAD = ? (a) ?#% (b) &amp;?# (c) *#/ (d) ??#</div><div class="sol">M=*, A=?, D=#, O=%. L is new ⇒ new symbol; only (b) ends in ?#. <span class="ans">(b) &amp;?#</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">CAMEL → DBNFM. ROOM = ?</div><div class="sol">Each letter +1 ⇒ R→S, O→P, O→P, M→N. <span class="ans">SPPN (b)</span></div></div>
<div class="ex"><div class="q">BLEPIN = 987416, MATPIN = 123416. TABLE = ?</div><div class="sol">BLEPIN: B=9, L=8, E=7 (P=4, I=1, N=6). MATPIN: A=2, T=3. TABLE = T3 A2 B9 L8 E7. <span class="ans">32987 (a)</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">'hi mi si' = Air is life; 'si ni zi' = Balloon of Air; 'ci zi mi' = Life of Pl. Code for 'Pl'?</div><div class="sol">si = Air (1 &amp; 2); zi = of (2 &amp; 3); mi = life (1 &amp; 3). Left in sentence 3: ci. <span class="ans">(c) ci</span></div></div>
<div class="ex"><div class="q">321 = Glass of Tea; 426 = Tea is Brown; 796 = Trunks are Brown. Code for 'is'?</div><div class="sol">2 = Tea (1 &amp; 2); 6 = Brown (2 &amp; 3); remaining in 426 ⇒ is = 4. <span class="ans">(c) 4</span></div></div>
</div>
<div class="two">
<div class="ex"><div class="q">ENTHALPY = 50.5. ENTROPY = ?</div><div class="sol">ENTHALPY: 5+14+20+8+1+12+16+25 = 101; 101 ÷ 2 = 50.5. ENTROPY: 5+14+20+18+15+16+25 = 113 ⇒ 113 ÷ 2. <span class="ans">56.5 (c)</span></div></div>
<div class="ex"><div class="q">From D onwards every alternate letter is a capital. Code the 3rd day after Monday.</div><div class="sol">Capitals: D, F, H, J, L, N, P, R, T, V, X, Z. Thursday → T H u R s D a y. <span class="ans">(d) THuRsDay</span></div></div>
</div>
<div class="tip"><h4>💡 Exam tip</h4>Write the alphabet with numbers in the margin (1 min) — it prevents counting errors. Check your rule on <b>every</b> letter of the given word before applying it. For sentence codes, eliminate common words step by step.</div>

<div class="check"><h4>✅ Self-check</h4><ol>
<li>Odd one: 9, 25, 49, 63, 81. <span class="a">→ 63 (others are perfect squares)</span></li>
<li>In a syllogism, which term does not appear in the conclusion? <span class="a">→ middle term</span></li>
<li>All roses are flowers; some flowers are red. Does "Some roses are red" follow? <span class="a">→ No (All + Some ⇒ no definite conclusion)</span></li>
<li>"All A are B" — does "Some B are A" follow? <span class="a">→ Yes (conversion)</span></li>
<li>Son of my father's sister is my ___. <span class="a">→ cousin</span></li>
<li>Husband of my sister is my ___. <span class="a">→ brother-in-law</span></li>
<li>Position of R and its reverse position? <span class="a">→ 18 and 9</span></li>
<li>If CAT = DBU, then DOG = ? <span class="a">→ EPH</span></li>
<li>"564" = all the best, "736" = best of luck, "423" = all is luck. Code for "all"? <span class="a">→ 4</span></li></ol></div>

<div class="card"><h3>Recap — key points</h3><ul>
<li><b>Odd man out</b>: find the property shared by all but one (classification).</li>
<li><b>Syllogism</b>: 3 parts (major premise, minor premise, conclusion); 3 terms (major = predicate of conclusion, minor = subject, middle = common, absent in conclusion). Assume statements true; use Venn diagrams.</li>
<li><b>Blood relations</b>: draw a generation-wise tree with M/F; learn the relation table.</li>
<li><b>Coding</b>: letter shift, rearrangement, position / reverse position (27 − n) sums, symbol substitution, common-word method.</li></ul></div>
</section>
'''
detail = (detail.replace('@@PROPS@@', prop_figs()).replace('@@SYL@@', fig(syl_fig(), 'Some goats are veg; all veg are blessed'))
          .replace('@@TREE1@@', fig(tree1(), 'Example 1 — generation-wise tree')).replace('@@TREE2@@', fig(tree2(), 'Example 2'))
          .replace('@@ALPHA@@', alpha_table()))
open(OUT + 'ch03_detail.html', 'w').write(detail)

cheat = HEAD('Odd Man Out · Syllogism · Blood Relations · Coding–Decoding') + '''<div class="cols">
<div class="card"><h3>3.1 Odd Man Out (Classification)</h3>All items but one share a property; the one that doesn't is the answer.
<ul><li><b>Words</b>: category (fruit vs vegetable), capitals, gender</li><li><b>Pairs</b>: same relation in each pair (male–female)</li>
<li><b>Numbers</b>: even/odd, prime, squares, ÷11, digit sum, ratio 8:9</li><li><b>Letters</b>: vowel present?, gaps, opposite pairs (sum 27)</li><li><b>Figures</b>: count lines, rotation</li></ul>
Property splitting 2–2 ⇒ wrong property.</div>
<div class="card t6"><h3>3.2 Syllogism — parts &amp; terms</h3>
<b>Major premise</b> + <b>Minor premise</b> ⇒ <b>Conclusion</b> (deductive).<br>
Major term = predicate of conclusion · Minor term = subject of conclusion · Middle term = common to premises, absent in conclusion.<br>
<i>All humans are mortal; All Indians are humans ⇒ All Indians are mortal</i> (major: mortal, minor: Indians, middle: humans).</div>
<div class="card t7"><h3>Syllogism — rules</h3>
<table><tr><th>Premises</th><th>Conclusion</th></tr>
<tr><td>All + All</td><td>All</td></tr><tr><td>Some + All</td><td>Some</td></tr><tr><td>All + No</td><td>No</td></tr>
<tr><td>Some + No</td><td>Some … not</td></tr><tr><td>All + Some, Some + Some</td><td>none definite</td></tr></table>
Conversion: All A→B ⇒ Some B are A; Some ⇒ Some; No ⇒ No.<br>"Can be" ⇒ follows if <b>possible</b>. Complementary pair (Some / No, same terms) ⇒ <b>either</b>.<br>Codes: A only I · B only II · C either · D neither · E both.</div>
<div class="trap"><h4>🪤 Traps</h4><ul><li>All A are B ⇏ All B are A.</li><li>Don't use real-world facts.</li><li>Answer "A is B's ___", not the reverse.</li><li>"Only son of my father" = the speaker.</li></ul></div>
<div class="card t4"><h3>3.3 Blood relations</h3>
Draw a tree: each <b>generation on its own level</b>, M/F marked.
<table><tr><td>Father's/Mother's father</td><td>Grandfather</td></tr><tr><td>Father's brother / sister</td><td>Uncle / Aunt</td></tr>
<tr><td>Mother's brother / sister</td><td>Maternal uncle / aunt</td></tr><tr><td>Spouse's father / mother</td><td>Father/Mother-in-law</td></tr>
<tr><td>Child of uncle/aunt</td><td>Cousin</td></tr><tr><td>Spouse's sibling, sister's husband</td><td>Brother-in-law</td></tr>
<tr><td>Brother's wife</td><td>Sister-in-law</td></tr><tr><td>Child of brother/sister</td><td>Nephew / Niece</td></tr></table>
<i>"Ishika is daughter of my mother's daughter"</i> ⇒ Arun is her uncle. <i>"His son is my son's uncle"</i> ⇒ the man is my father.</div>
<div class="card t3"><h3>3.4 Coding–Decoding</h3>
<ul><li><b>Letter shift</b>: DPT→EQU (+1) so TRY→USZ</li><li><b>Rearrange</b>: BLOWN→BLNOW (alphabetical) so RIGHT→GHIRT</li>
<li><b>Reverse-position sum</b>: PAC = 11+26+24 = 61; NEP = 46</li><li><b>Symbols</b>: MADAM = *?#?* ⇒ LAD = &amp;?#</li>
<li><b>Word codes</b>: common word ↔ common code (321 Glass of Tea; 426 Tea is Brown ⇒ 2 = Tea)</li></ul></div>
<div class="memo"><h4>🧠 Alphabet</h4><span class="big">EJOTY = 5·10·15·20·25</span><br>Reverse position = 27 − n. Opposites: A-Z B-Y C-X D-W E-V F-U G-T H-S I-R J-Q K-P L-O M-N.</div>
<div class="tip"><h4>💡 Method</h4>Pattern → test on every letter/option → apply. Write the A–Z numbers in the margin first.</div>
</div></section>
'''
open(OUT + 'ch03_cheat.html', 'w').write(cheat)

quick = '''<div class="qchap t2"><h3><span class="n">Ch 3</span>Mathematical Logic (Reasoning)</h3>
<ul><li><b>Odd man out</b>: property shared by all but ONE (number: even/prime/square/÷11/ratio; letters: vowels, opposite pairs sum 27).</li>
<li><b>Syllogism</b>: major premise + minor premise ⇒ conclusion. Major term = predicate of conclusion; minor = subject; middle = in both premises, not in conclusion.</li>
<li>All+All⇒All · Some+All⇒Some · All+No⇒No · Some+No⇒Some not · All+Some / Some+Some ⇒ nothing. All A are B ⇒ Some B are A only. Complementary pair ⇒ either. Codes A/B/C/D/E = only I / only II / either / neither / both.</li>
<li><b>Blood relation</b>: tree, generations on levels, mark M/F; "only son of my father" = speaker.</li>
<li><b>Coding</b>: A=1…Z=26, <b>EJOTY</b> 5-10-15-20-25; reverse = 27 − n; shift / rearrange / sum of positions / symbols / common-word.</li></ul></div>
'''
open(OUT + 'ch03_quick.html', 'w').write(quick)
print('ok')
