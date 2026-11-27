import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
exp = {'o3':14,'o5':4270,'o6':86,'o11':63,'c6':32987,'c8':4,'c12':4,'c13':9}
syl = {'y1':4,'y2':4,'y3':0,'y4':1,'y6':1,'y7':0,'y8':3,'y9':0,'y10':2,'y13':0,'y14':0}
typed = {'o1':'Potato','o2':'Cow-Buffalo','o4':'salary','o7':'GHTV','o8':'abdf','o9':'Bird','o10':'Nagpur','y5':'neither','y11':'no','y12':'middle term',
 'r1':'maternal uncle','r2':'father','r3':'Mother','r4':'granddaughter','r5':'(d)','r6':'wife','r7':'grandfather','r8':'grandmother','r9':"E's daughter",'r10':'cousin','r11':'brother-in-law','r12':'cousin',
 'c1':'USZ','c2':'GHIRT','c3':'46','c4':'&?#','c5':'SPPN','c7':'ci','c9':'56.5','c10':'THuRsDay','c11':'EPH'}
for k,v in syl.items(): typed[k] = 'ABCDE'[v]
alt = {'y1':'both','y10':'either','y8':'D','y3':'only I','r1':'uncle','c4':'b'}
wrong = {'y10':'D','y4':'A','r1':'father','r10':'nephew','c1':'USY','c10':'THURSDAY','o7':'ABYZ','r4':'grandson','y5':'E','r9':"E's son",'c3':'61'}
URL = 'file://' + _LABS + '/chapter-labs/Logical_Reasoning_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots3/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k:(ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k]-v) > 1e-9}
    print('examples', len(ans), 'mismatches', bad)
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    fails = []
    for k in ans:
        val = typed.get(k) or (str(ans[k]) if ans[k] is not None else None)
        if val is None: fails.append((k, 'NO TYPED', pg.evaluate(f'EXS["{k}"].ansText'))); continue
        fb = chk(k, val)
        if not fb.startswith('✓'): fails.append((k, val, fb[:70]))
    for k, v in alt.items():
        fb = chk(k, v)
        if not fb.startswith('✓'): fails.append(('alt', k, v))
    print('check fails', fails)
    print('wrong accepted', [k for k, v in wrong.items() if chk(k, v).startswith('✓')])
    print('code rules on book:', pg.evaluate("[['DPT','EQU'],['BLOWN','BLNOW'],['PAC','61'],['CAMEL','DBNFM'],['ENTHALPY','50.5']].map(([w,c]) => CRULES.filter(R => R.f(w) === c).map(R => R.id))"))
    print('sentences:', pg.evaluate("[sentenceSolve(parseSentences('hi mi si = Air is life\\nsi ni zi = Balloon of Air\\nci zi mi = Life of Pl')).cand.pl, sentenceSolve(parseSentences('3 2 1 = Glass of Tea\\n4 2 6 = Tea is Brown\\n7 9 6 = Trunks are Brown')).cand.is, sentenceSolve(parseSentences('5 6 4 = all the best\\n7 3 6 = best of luck\\n4 2 3 = all is luck')).cand.all]"))
    print('odd:', pg.evaluate("[['5720, 6710, 2640, 4270','num'],['3, 5, 11, 14, 17, 21','num'],['16-18, 56-63, 96-108, 86-99','pair'],['ABYZ, CDWX, EFUV, GHTV','let'],['PQXZ, CQBN, ABDF, PRMN','let'],['9, 25, 49, 63, 81','num']].map(([s,k]) => { const it = s.split(',').map(x=>x.trim()); return [...new Set(oddAnalyse(it,k).filter(r=>r.odd>=0).map(r=>it[r.odd]+':'+r.name))]; })"))
    print('rel:', pg.evaluate("[['father','sister','son'],['mother','brother'],['wife','father'],['brother','wife'],['son','wife'],['mother','mother'],['father','brother','daughter'],['sister','son'],['husband','sister']].map(w => w.join('-')+'='+(relCompose(w)||{}).name)"))
    for t in ['syl','blood','code','odd']:
        for _ in range(12): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.q, e.ansText])')
    print('generated', len(gen), [g for g in gen if 'undefined' in str(g) or 'null' in str(g[2])])
    import random
    for g in random.sample(gen, 12): print('  ', g[0], '|', g[1][:110].replace('<br>',' / '), '=>', g[2])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="drill"]')
    for i in range(12): pg.click('.po >> nth=0'); pg.click('#pNext')
    pg.click('#tabs [data-tab="syl"]')
    for k in ['Doctors','Pens (either)','Birds']:
        pg.click(f'[data-sp="{k}"]'); print('  syl', k, pg.inner_text('#syOut .stat'))
    pg.screenshot(path='shots3/syl_birds.png', full_page=True)
    pg.click('#tabs [data-tab="blood"]')
    for x in ['L+M/N−O','L−M×O/P','N/M×L/O','M+L/O×N']: pg.click(f'[data-ce="{x}"]'); print('  cd', x, pg.inner_text('#cdOut').split('\n')[-1][:120])
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="syl"]'); m.screenshot(path='shots3/m_syl.png', full_page=True)
    print('ERRORS', errs)
