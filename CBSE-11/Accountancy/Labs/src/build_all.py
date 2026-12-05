"""Build ../Accountancy_Lab_Complete.html: hub (unit cards + progress) + every lab from labs.json in one offline file.
Mirrors CBSE-11/Applied-Maths/Labs/src/build_all.py; the kit is read from there."""
import json, os
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = os.path.abspath(D + '../chapter-labs') + '/'
KIT = os.path.abspath(D + '../../../Applied-Maths/Labs/src') + '/'
rd = lambda p: open(p, encoding='utf-8').read()
labs = json.load(open(D + 'labs.json', encoding='utf-8'))
UNITS = {'1': ('Theoretical Framework', 12), '2': ('Accounting Process', 44), '3': ('Financial Statements of Sole Proprietorship', 24), 'C': ('Project Work (Part C)', 20)}

# count examples & quiz questions from the built single labs
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    for L in labs:
        pg.goto('file://' + OUT + L['out']); pg.wait_for_timeout(300)
        L['n'] = pg.evaluate('LAB.examples.length'); L['nq'] = pg.evaluate('QZ.bank.length')
    b.close()

css = rd(KIT + 'kit.css') + '\n' + rd(D + 'acc.css')
data = {'kitJs': rd(KIT + 'kit.js') + '\n' + rd(D + 'acckit.js'), 'kitCss': css, 'units': {k: list(v) for k, v in UNITS.items()},
        'labs': [{k: L[k] for k in ('id', 'title', 'sub', 'unit', 'ch', 'tabs', 'blurb', 'n', 'nq')} | {'body': rd(D + L['js'])} for L in labs]}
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
.card.soon{opacity:.55;cursor:default}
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

# labs planned but not yet built show as greyed cards so the student sees the full map
PLANNED = [('acc0812', 'Journal &amp; GST', 'Ch 7, 8, 12', '2', 'Vouchers, journal entries, GST (CGST/SGST/IGST), discounts, compound entries'),
           ('acc0914', 'Ledger &amp; Trial Balance', 'Ch 9, 14', '2', 'Posting, balancing c/d–b/d, trial balance, errors it catches'),
           ('acc1011', 'Cash Book &amp; Subsidiary Books', 'Ch 10–11', '2', 'Double-column cash book, petty cash, day books'),
           ('acc13', 'Bank Reconciliation', 'Ch 13', '2', 'Cash book vs pass book, overdraft, amended cash book'),
           ('acc1516', 'Depreciation, Provisions &amp; Reserves', 'Ch 15–16', '2', 'SLM vs WDV, disposal, provision for depreciation, reserves'),
           ('acc17', 'Rectification of Errors', 'Ch 17', '2', 'Error types, rectifying entries, suspense account'),
           ('acc1819', 'Final Accounts', 'Ch 18–19', '3', 'Trading, P&amp;L, balance sheet with every adjustment'),
           ('acc20', 'Incomplete Records', 'Ch 20', '3', 'Statement of affairs, profit from capitals'),
           ('acc0104', 'Foundations', 'Ch 1–4', '1', 'Terms, concepts, bases of accounting, GST features'),
           ('accproj', 'Project Companion', 'Part C', 'C', 'Transactions → journal → ledger → trial balance → final accounts')]
built = {L['id'] for L in labs}
data['planned'] = [dict(id=i, title=t, ch=c, unit=u, blurb=b) for i, t, c, u, b in PLANNED if i not in built]
blob = json.dumps(data, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '\\u003c!--')

html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Accountancy Lab</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>{css}{hub_css}</style></head><body>
<div class="hub" id="hub">
 <section class="hero"><div><div class="eyebrow">CBSE Class 11 · Accountancy (055) · T.S. Grewal chapter order · 2026-27</div><h1>Accountancy Lab</h1>
  <p>Interactive labs for every chapter. In each: play with the idea, try the questions yourself, reveal the solution one step at a time, then test yourself with the quiz. Formats are exactly the ones the examiner expects.</p></div>
  <div class="kpis"><div class="kpi"><span>Examples solved</span><b id="kSol">0</b></div><div class="kpi"><span>Labs quiz-ready</span><b id="kQz">0</b></div><div class="kpi"><span>Overall</span><b id="kPct">0%</b></div></div></section>
 <div id="cont"></div>
 <div id="units" style="display:flex;flex-direction:column;gap:22px"></div>
 <section class="panel how"><h3>How to use each lab (and score full marks)</h3><ol>
  <li><b>Start tab</b>: read the big idea, then open the interactive tabs and play until the idea feels obvious.</li>
  <li><b>Worked examples</b>: write your own answer first and press <b>Check</b>. Stuck? Reveal <b>one step</b> at a time, not the whole solution.</li>
  <li>Use <b>+ random problem</b> buttons for endless fresh practice with full solutions.</li>
  <li><b>Quiz</b>: 10 random MCQ / assertion–reason / case questions. Aim for 9+/10 in every lab ("quiz-ready").</li>
  <li><b>Format sheet</b>: revise the night before; read "Where marks are lost" in each lab.</li></ol>
  <p class="note">Progress is saved in this browser only. <button class="btn small reset" id="rst">Reset all progress</button> <span id="rstC"></span></p></section>
</div>
<div class="viewer" id="viewer"><div class="vbar"><button class="btn small" id="back">← All labs</button><select id="pick" aria-label="Choose lab"></select><span class="sp"></span><span class="note" id="vprog"></span></div><iframe id="frame" title="Lab"></iframe></div>
<script type="application/json" id="labdata">{blob}</script>
<script>
const DATA = JSON.parse(document.getElementById('labdata').textContent), $ = s => document.querySelector(s);
const st = {{ get(k, d){{ try {{ const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }} catch(e){{ return d; }} }}, set(k, v){{ try {{ localStorage.setItem(k, JSON.stringify(v)); }} catch(e){{}} }} }};
const esc = s => s.replace(/<\\/script/gi, '<\\\\/script');
function docFor(L){{
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${{L.title}}</title><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>${{DATA.kitCss}}</style></head><body>
<header class="top"><div><div class="sub">${{L.sub}}</div><h1>${{L.title}}</h1></div><div class="prog" id="prog"></div></header>
<nav class="tabs" aria-label="Topics"><div class="in" id="tabs" role="tablist"></div></nav>
<div class="wrap"><main id="main" style="display:flex;flex-direction:column;gap:16px;min-width:0"></main>
<p class="note" style="text-align:center">CBSE Class XI Accountancy (055), syllabus 2026-27, T.S. Grewal chapter order. Original illustrations; every figure verified. Works offline; progress is saved in this browser.</p></div>
<scr`+`ipt>${{esc(DATA.kitJs)}}
${{esc(L.body)}}
setupLab({{id:'${{L.id}}', tabs:${{L.tabs}}}});
</scr`+`ipt></body></html>`;
}}
function stats(L){{ const s = Math.min(st.get(L.id + ':solved', []).length, L.n), q = st.get(L.id + ':quizbest', null); return {{s, q}}; }}
function cardFor(L){{ const x = stats(L), pct = Math.round(x.s / L.n * 100);
  return `<button class="card" data-open="${{L.id}}"><span class="ch">${{L.ch}} · ${{L.n}} worked examples · ${{L.nq}}-question quiz bank</span><h3>${{L.title.replace(' Lab', '')}}</h3><p>${{L.blurb}}</p><span class="pb"><i style="width:${{pct}}%"></i></span><span class="st"><span>${{x.s}}/${{L.n}} solved</span><span>${{x.q != null ? `Quiz best ${{x.q}}/10${{x.q >= 9 ? ' <span class="badge-done">✓ ready</span>' : ''}}` : 'Quiz not taken'}}</span></span><span class="go">Open lab →</span></button>`; }}
function soonFor(P){{ return `<div class="card soon"><span class="ch">${{P.ch}} · coming next</span><h3>${{P.title}}</h3><p>${{P.blurb}}</p><span class="st"><span>Not built yet</span></span></div>`; }}
function renderHub(){{
  let tot = 0, sol = 0, ready = 0;
  DATA.labs.forEach(L => {{ const x = stats(L); tot += L.n; sol += x.s; if (x.q >= 9) ready++; }});
  $('#kSol').textContent = `${{sol}}/${{tot}}`; $('#kQz').textContent = `${{ready}}/${{DATA.labs.length}}`; $('#kPct').textContent = Math.round(sol / tot * 100) + '%';
  const last = st.get('acchub:last', null), LL = DATA.labs.find(l => l.id === last);
  $('#cont').innerHTML = LL ? `<button class="btn primary" data-open="${{LL.id}}">Continue: ${{LL.title}} →</button>` : '';
  $('#units').innerHTML = Object.entries(DATA.units).map(([u, [name, marks]]) => `<section class="unit"><h2><span class="u">${{u === 'C' ? 'Part C' : 'Unit ' + u}}</span>${{name}}<span class="m">${{marks}} marks</span></h2><div class="cards">${{DATA.labs.filter(L => L.unit === u).map(cardFor).join('')}}${{DATA.planned.filter(P => P.unit === u).map(soonFor).join('')}}</div></section>`).join('');
}}
function openLab(id, push = true){{
  const L = DATA.labs.find(l => l.id === id); if (!L) return closeLab(false);
  st.set('acchub:last', id); document.body.classList.add('viewing'); $('#pick').value = id; document.title = L.title.replace(/&amp;/g, '&');
  $('#frame').srcdoc = docFor(L); upd(L);
  if (push && location.hash !== '#' + id) history.pushState(null, '', '#' + id); window.scrollTo(0, 0);
}}
function upd(L){{ const x = stats(L); $('#vprog').textContent = `${{L.ch}} · ${{x.s}}/${{L.n}} solved`; }}
function closeLab(push = true){{ document.body.classList.remove('viewing'); $('#frame').srcdoc = ''; document.title = 'Accountancy Lab'; renderHub(); if (push) history.pushState(null, '', location.pathname + location.search); }}
$('#pick').innerHTML = DATA.labs.map(L => `<option value="${{L.id}}">${{L.ch}} · ${{L.title.replace(/&amp;/g, '&')}}</option>`).join('');
$('#pick').onchange = e => openLab(e.target.value);
$('#back').onclick = () => closeLab();
document.addEventListener('click', e => {{ const b = e.target.closest('[data-open]'); if (b) openLab(b.dataset.open); }});
window.addEventListener('popstate', () => {{ const id = location.hash.slice(1); id ? openLab(id, false) : closeLab(false); }});
setInterval(() => {{ if (document.body.classList.contains('viewing')){{ const L = DATA.labs.find(l => l.id === $('#pick').value); if (L) upd(L); }} }}, 2000);
let armed = false; $('#rst').onclick = () => {{ if (!armed){{ armed = true; $('#rstC').innerHTML = 'Click again to confirm.'; setTimeout(() => {{ armed = false; $('#rstC').textContent = ''; }}, 4000); return; }}
  DATA.labs.forEach(L => ['solved', 'quizbest', 'tab'].forEach(k => {{ try {{ localStorage.removeItem(L.id + ':' + k); }} catch(e){{}} }})); try {{ localStorage.removeItem('acchub:last'); }} catch(e){{}} armed = false; $('#rstC').textContent = 'Progress cleared.'; renderHub(); }};
renderHub(); if (location.hash.length > 1) openLab(location.hash.slice(1), false);
</script><script src="../../../site/labnav.js"></script></body></html>'''
open(os.path.abspath(D + '../Accountancy_Lab_Complete.html'), 'w', encoding='utf-8', newline='\n').write(html)
print('written', len(html), [(L['id'], L['n'], L['nq']) for L in labs], 'total', sum(L['n'] for L in labs))
