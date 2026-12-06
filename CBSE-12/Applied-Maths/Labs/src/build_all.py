import json, re, os
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = os.path.abspath(D + '../chapter-labs') + '/'
labs = json.load(open(D + 'labs.json', encoding='utf-8'))
K = os.path.abspath(D + '../../../../CBSE-11/Applied-Maths/Labs/src') + '/'  # the Class 11 kit: one source, never copied
UNITS = {'I': ('Numbers, Quantification & Numerical Applications', 11), 'II': ('Algebra', 10), 'III': ('Calculus', 15), 'IV': ('Probability Distributions', 10),
         'V': ('Inferential Statistics', 5), 'VI': ('Time-based Data', 6), 'VII': ('Financial Mathematics', 15), 'VIII': ('Linear Programming', 8)}

# count examples & quiz questions from the built single labs
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    for L in labs:
        if L.get('std'):  # standalone lab (other-labs/): embedded whole, nothing to count
            L['n'] = L['nq'] = L['tabcount'] = 0; continue
        pg.goto('file://' + OUT + L['out']); pg.wait_for_timeout(300)
        L['n'] = pg.evaluate('LAB.examples.length'); L['nq'] = pg.evaluate('QZ.bank.length')
        L['tabcount'] = pg.evaluate('LAB.tabs.length')
    b.close()

css = open(K + 'kit.css', encoding='utf-8').read() + chr(10) + open(K + 'xb.css', encoding='utf-8').read()  # kit + example browser/player (xb), as build.py
def entry(L):
    if L.get('std'):  # whole HTML document, shown as-is in the viewer iframe
        return {k: L.get(k) for k in ('id', 'title', 'sub', 'unit', 'ch', 'blurb', 'n', 'nq', 'meta', 'keys', 'prog')} | {'std': True, 'html': re.sub(r'<script src="[^"]*labnav\.js"></script>', '', open(D + L['html'], encoding='utf-8').read())}  # no Study Hub bar inside the viewer
    return {k: L[k] for k in ('id', 'title', 'sub', 'unit', 'ch', 'tabs', 'blurb', 'n', 'nq')} | {'body': open(D + L['js'], encoding='utf-8').read()}
data = {'kitJs': open(K + 'kit.js', encoding='utf-8').read() + chr(10) + open(K + 'xb.js', encoding='utf-8').read(), 'kitCss': css, 'units': {k: list(v) for k, v in UNITS.items()}, 'labs': [entry(L) for L in labs]}
# neither '</' nor '<!--' may reach the HTML parser inside the JSON <script> block
blob = json.dumps(data, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '\\u003c!--')

hub_css = '''
body{margin:0}
.hub{max-width:1180px;margin:0 auto;padding:22px 16px 40px;display:flex;flex-direction:column;gap:18px}
.hero{display:grid;grid-template-columns:1.4fr 1fr;gap:18px;align-items:end}
.hero h1{font-family:var(--f-display);font-size:clamp(30px,5vw,48px);line-height:1.02;margin:6px 0 8px;letter-spacing:-.02em}
.hero p{margin:0;color:var(--muted);max-width:60ch}
.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.kpi{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.kpi span{display:block;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em}
.kpi b{font-family:var(--f-mono);font-size:24px}
.unit{display:flex;flex-direction:column;gap:10px}
.unit h2{font-family:var(--f-display);font-size:20px;margin:0;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}
.unit h2 .u{font-family:var(--f-mono);font-size:13px;color:var(--accent);background:var(--accent-soft);border-radius:6px;padding:2px 8px}
.unit h2 .m{font-size:13px;color:var(--muted);font-family:var(--f-body);font-weight:500}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}
.card{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:8px;text-align:left;cursor:pointer;font:inherit;color:var(--ink);transition:border-color .15s,transform .15s}
.card:hover,.card:focus-visible{border-color:var(--accent);transform:translateY(-2px)}
.card .ch{font-family:var(--f-mono);font-size:12px;color:var(--muted)}
.card h3{margin:0;font-family:var(--f-display);font-size:19px;line-height:1.15}
.card p{margin:0;font-size:14px;color:var(--muted)}
.card .pb{height:8px;border-radius:5px;background:var(--grid);overflow:hidden}.card .pb i{display:block;height:100%;background:var(--pos);border-radius:5px}
.card .st{display:flex;justify-content:space-between;font-size:13px;color:var(--muted);gap:8px;flex-wrap:wrap}
.card .go{color:var(--accent);font-weight:600;font-size:14px}
.badge-done{color:var(--pos);font-weight:600}
.viewer{display:none;flex-direction:column;height:100vh;height:100dvh}
.vbar{display:flex;align-items:center;gap:10px;padding:8px 12px;border-bottom:1px solid var(--line);background:var(--paper);flex-wrap:wrap}
.vbar select{max-width:100%;font:inherit;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--paper);color:var(--ink)}
.vbar .sp{flex:1}.vbar select{flex:1;min-width:0;max-width:420px}@media (max-width:600px){#vprog,.vbar .sp{display:none}}
#frame{flex:1;border:0;width:100%;background:var(--bg)}
body.viewing .hub{display:none}body.viewing .viewer{display:flex}
.how ol{margin:6px 0 0;padding-left:20px}.how li{margin:4px 0}
.reset{font-size:13px}
@media (max-width:760px){.hero{grid-template-columns:1fr}.kpis{grid-template-columns:repeat(3,1fr)}.kpi b{font-size:19px}}
'''

html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Applied Maths XII Lab</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>{css}{hub_css}</style></head><body>
<div class="hub" id="hub">
 <section class="hero"><div><div class="eyebrow">CBSE Class 12 · Applied Mathematics (241) · syllabus 2026-27</div><h1>Applied Maths XII Lab</h1>
  <p>Interactive chapter labs for Class 12 Applied Maths. In each: play with the idea, try the book's questions yourself, reveal the solution one step at a time, then test yourself with the quiz.</p></div>
  <div class="kpis"><div class="kpi"><span>Examples solved</span><b id="kSol">0</b></div><div class="kpi"><span>Chapters quiz-ready</span><b id="kQz">0</b></div><div class="kpi"><span>Overall</span><b id="kPct">0%</b></div></div></section>
 <div id="cont"></div>
 <div id="units" style="display:flex;flex-direction:column;gap:22px"></div>
 <section class="panel how"><h3>How to use each lab (and score full marks)</h3><ol>
  <li><b>Start tab</b>: read the big idea, then open the interactive tabs and play until the idea feels obvious.</li>
  <li><b>Worked examples</b>: write your own answer first and press <b>Check</b>. Stuck? Reveal <b>one step</b> at a time, not the whole solution.</li>
  <li>Use <b>+ random problem</b> buttons for endless fresh practice with full solutions.</li>
  <li><b>Quiz</b>: 10 random MCQ / assertion–reason / case questions. Aim for 9+/10 in every chapter ("quiz-ready").</li>
  <li><b>Formula sheet</b>: revise the night before; read "Where marks are lost" and the book slips flagged in each lab.</li></ol>
  <p class="note">Progress is saved in this browser only. <button class="btn small reset" id="rst">Reset all progress</button> <span id="rstC"></span></p></section>
</div>
<div class="viewer" id="viewer"><div class="vbar"><button class="btn small" id="back">← All chapters</button><select id="pick" aria-label="Choose chapter"></select><span class="sp"></span><span class="note" id="vprog"></span></div><iframe id="frame" title="Lab"></iframe></div>
<script type="application/json" id="labdata">{blob}</script>
<script>
const DATA = JSON.parse(document.getElementById('labdata').textContent), $ = s => document.querySelector(s);
const st = {{ get(k, d){{ try {{ const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }} catch(e){{ return d; }} }}, set(k, v){{ try {{ localStorage.setItem(k, JSON.stringify(v)); }} catch(e){{}} }} }};
const esc = s => s.replace(/<\\/script/gi, '<\\\\/script');
function docFor(L){{
  if (L.std) return L.html;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${{L.title}}</title><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>${{DATA.kitCss}}</style></head><body>
<header class="top"><div><div class="sub">${{L.sub}}</div><h1>${{L.title}}</h1></div><div class="prog" id="prog"></div></header>
<nav class="tabs" aria-label="Topics"><div class="in" id="tabs" role="tablist"></div></nav>
<div class="wrap"><main id="main" style="display:flex;flex-direction:column;gap:16px;min-width:0"></main>
<p class="note" style="text-align:center">CBSE Class XII Applied Mathematics (241), syllabus 2026-27; built from the CBSE Student Support Material (2021). Works offline; progress is saved in this browser.</p></div>
<scr`+`ipt>${{esc(DATA.kitJs)}}
${{esc(L.body)}}
setupLab({{id:'${{L.id}}', tabs:${{L.tabs}}}});
</scr`+`ipt></body></html>`;
}}
const KIT = DATA.labs.filter(L => !L.std);
function stats(L){{
  if (L.std){{ const p = L.prog; if (!p) return {{s: 0, q: null, tot: 0}}; const v = st.get(p.visited, []); const s = Array.isArray(v) ? v.filter(i => i !== 'start').length : 0; const q = st.get(p.best, null); return {{s: Math.min(s, p.total), q: q > 0 ? q : null, tot: p.total}}; }}
  const s = Math.min(st.get(L.id + ':solved', []).length, L.n), q = st.get(L.id + ':quizbest', null); return {{s, q, tot: L.n}}; }}
function quizTxt(q){{ return q != null ? `Quiz best ${{q}}/10${{q >= 9 ? ' <span class="badge-done">✓ ready</span>' : ''}}` : 'Quiz not taken'; }}
function cardFor(L){{
  const x = stats(L), pct = x.tot ? Math.round(x.s / x.tot * 100) : 0;
  const head = L.std ? `${{L.ch}} · ${{L.meta}}` : `${{L.ch}} · ${{L.n}} worked examples · ${{L.nq}}-question quiz bank`;
  const prog = x.tot ? `<span class="pb"><i style="width:${{pct}}%"></i></span><span class="st"><span>${{x.s}}/${{x.tot}} ${{L.std ? 'sections opened' : 'solved'}}</span><span>${{quizTxt(x.q)}}</span></span>` : `<span class="st"><span>Standalone lab · remembers your last tab</span></span>`;
  return `<button class="card" data-open="${{L.id}}"><span class="ch">${{head}}</span><h3>${{L.title.replace(' Lab', '')}}</h3><p>${{L.blurb}}</p>${{prog}}<span class="go">Open lab →</span></button>`;
}}
function renderHub(){{
  let tot = 0, sol = 0, ready = 0;
  KIT.forEach(L => {{ const x = stats(L); tot += L.n; sol += x.s; if (x.q >= 9) ready++; }});
  $('#kSol').textContent = `${{sol}}/${{tot}}`; $('#kQz').textContent = `${{ready}}/${{KIT.length}}`; $('#kPct').textContent = Math.round(sol / tot * 100) + '%';
  const last = st.get('xiihub:last', null), LL = DATA.labs.find(l => l.id === last);
  $('#cont').innerHTML = LL ? `<button class="btn primary" data-open="${{LL.id}}">Continue: ${{LL.title}} →</button>` : '';
  $('#units').innerHTML = Object.entries(DATA.units).filter(([u]) => DATA.labs.some(L => L.unit === u)).map(([u, [name, marks]]) => `<section class="unit"><h2><span class="u">Unit ${{u}}</span>${{name}}<span class="m">${{marks}} marks</span></h2><div class="cards">${{DATA.labs.filter(L => L.unit === u).map(cardFor).join('')}}</div></section>`).join('');
}}
function openLab(id, push = true){{
  const L = DATA.labs.find(l => l.id === id); if (!L) return closeLab(false);
  st.set('xiihub:last', id); document.body.classList.add('viewing'); $('#pick').value = id; document.title = L.title.replace(/&amp;/g, '&');
  $('#frame').srcdoc = docFor(L); upd(L);
  if (push && location.hash !== '#' + id) history.pushState(null, '', '#' + id); window.scrollTo(0, 0);
}}
function upd(L){{ const x = stats(L); $('#vprog').textContent = x.tot ? `${{L.ch}} · ${{x.s}}/${{x.tot}} ${{L.std ? 'sections opened' : 'solved'}}` : L.ch; }}
function closeLab(push = true){{ document.body.classList.remove('viewing'); $('#frame').srcdoc = ''; document.title = 'Applied Maths XII Lab'; renderHub(); if (push) history.pushState(null, '', location.pathname + location.search); }}
$('#pick').innerHTML = DATA.labs.map(L => `<option value="${{L.id}}">${{L.ch}} · ${{L.title.replace(/&amp;/g, '&')}}</option>`).join('');
$('#pick').onchange = e => openLab(e.target.value);
$('#back').onclick = () => closeLab();
document.addEventListener('click', e => {{ const b = e.target.closest('[data-open]'); if (b) openLab(b.dataset.open); }});
window.addEventListener('popstate', () => {{ const id = location.hash.slice(1); id ? openLab(id, false) : closeLab(false); }});
setInterval(() => {{ if (document.body.classList.contains('viewing')){{ const L = DATA.labs.find(l => l.id === $('#pick').value); if (L) upd(L); }} }}, 2000);
let armed = false; $('#rst').onclick = () => {{ if (!armed){{ armed = true; $('#rstC').innerHTML = 'Click again to confirm.'; setTimeout(() => {{ armed = false; $('#rstC').textContent = ''; }}, 4000); return; }}
  KIT.forEach(L => ['solved', 'quizbest', 'tab'].forEach(k => {{ try {{ localStorage.removeItem(L.id + ':' + k); }} catch(e){{}} }}));
  try {{ const pre = DATA.labs.filter(L => L.std).flatMap(L => L.keys || []); Object.keys(localStorage).filter(k => pre.some(p => k.startsWith(p))).forEach(k => localStorage.removeItem(k)); }} catch(e){{}}
  try {{ localStorage.removeItem('xiihub:last'); }} catch(e){{}} armed = false; $('#rstC').textContent = 'Progress cleared.'; renderHub(); }};
renderHub(); if (location.hash.length > 1) openLab(location.hash.slice(1), false);
</script><script src="../../../site/labnav.js"></script></body></html>'''
open(os.path.abspath(D + '../Applied_Maths_XII_Lab_Complete.html'), 'w', encoding='utf-8', newline='\n').write(html)  # LF on every OS
print('written', len(html), [(L['id'], L['n'], L['nq']) for L in labs], 'total', sum(L['n'] for L in labs))
