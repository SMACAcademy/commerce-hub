import os as _os
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
import math
exp = {'k1':127.5,'k2':10,'k3':37.5,'k4':45,'k5':15,'k6':130,'k7':160,'k17':22,'k18':44,'k19':720/11,'k20':52.5,'k21':18*math.pi,'c9':110,'c11':40,'c14':1,'c17':20,
 'w1':20/9,'w2':30,'w3':15,'w4':20/3,'w5':28,'w6':25,'w7':22/3,'w8':45/4,'w9':17.5,'w10':56,'w11':285,'w12':15,'w13':6,'w14':10,'w15':40,'w16':30/7,'w17':180,'w18':12,'w19':18,'w20':7.2,
 's1':1.5,'s2':1,'s3':120,'s4':28,'s5':50,'s6':12,'s7':5,'s8':480,'s9':100,'s10':81,'s12':4/3,'s13':70,'s14':2,'s15':15,'s16':48,'s17':30}
typed = {'k8':'25 5/11','k9':'16 4/11','k10':'32 8/11','k11':'10 10/11','k12':'15 9/11','k13':'43 7/11','k14':'43 7/11','k15':'26 2/11','k16':'24','k22':'5 5/11','k23':'9:45 am','k24':'3:55 pm',
 'c1':'Friday','c2':'Sat','c3':'Saturday','c4':'Monday','c5':'Saturday','c6':'Thursday','c7':'Saturday','c8':'Monday','c10':'Monday','c12':'Sunday','c13':'Saturday','c15':'no','c16':'Friday',
 's11':'10 am','p1':'Kavya, Priya','p2':'Rani','p3':'Deccan','p4':'Yellow','p5':'R and U','p6':'Director I','p7':'Tuesday','k19':'65 5/11'}
alt = {'k8':'18 2/11','k12':'16 10/11','k13':'10 10/11','k15':'17 5/11','k16':'30 6/11','k8b':'280/11'}
wrong = {'k8':'25','k1':'120','c1':'Thursday','c4':'Sunday','p1':'Priya, Diya','c15':'yes','k24':'4:55 pm','w1':'9','s16':'75','k13':'43','p6':'Director II'}
URL = 'file://' + _LABS + '/chapter-labs/Daily_Life_Maths_Lab.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'shots2/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    ans = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, isNaN(e.ans) ? null : e.ans]))')
    bad = {k:(ans.get(k), v) for k, v in exp.items() if ans.get(k) is None or abs(ans[k]-v) > 1e-6*max(1,abs(v))}
    print('examples', len(ans), 'mismatches', bad)
    fails = []
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    for k in ans:
        val = typed.get(k) or (str(round(ans[k], 4)) if ans[k] is not None else None)
        if val is None: fails.append((k, 'NO TYPED', pg.evaluate(f'EXS["{k}"].ansText'))); continue
        fb = chk(k, val)
        if not fb.startswith('✓'): fails.append((k, val, fb[:60]))
    for k, v in alt.items():
        kk = k.rstrip('b'); fb = chk(kk, v)
        if not fb.startswith('✓'): fails.append(('alt', kk, v, fb[:50]))
    print('check fails', fails)
    wf = [k for k, v in wrong.items() if chk(k, v).startswith('✓')]
    print('wrong accepted', wf)
    print('dow vs JS:', pg.evaluate('''(() => { let bad = 0; for (let i = 0; i < 3000; i++){ const Y = 1 + Math.floor(Math.random()*3000), M = 1 + Math.floor(Math.random()*12), d = 1 + Math.floor(Math.random()*mDays(Y)[M-1]); if (dowSteps(d,M,Y).code !== jsDow(d,M,Y)) bad++; } return bad; })()'''))
    print('angle solver self-check:', pg.evaluate('''(() => { let bad = 0; for (let H = 1; H <= 12; H++) for (let A = 0; A <= 180; A++) timesForAngle(H, A).forEach(s => { if (Math.abs(clockAngle(H, s.num/11) - A) > 1e-9) bad++; }); return bad; })()'''))
    print('puzzle solutions:', pg.evaluate('''(() => PZ.map(pz => { const n = pz.names.length; cwN = n; let cnt = 0; const perm = (arr, l) => { if (l === n){ const P = {}; arr.forEach((x, i) => P[x] = i); if (pz.kind === 'circle' && P[pz.names[0]] !== 0) return; if (pz.clues.every(c => c[2](P))) cnt++; return; } for (let i = l; i < n; i++){ [arr[l], arr[i]] = [arr[i], arr[l]]; perm(arr, l + 1); [arr[l], arr[i]] = [arr[i], arr[l]]; } }; perm(pz.names.slice(), 0); const P = {}; pz.sol.forEach((x, i) => P[x] = i); return [pz.id, cnt, pz.clues.every(c => c[2](P))]; }))()'''))
    for t in ['clock','cal','work','sdt']:
        for _ in range(10): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => e.id.startsWith("g")).map(e => [e.topic, e.ans, e.q, e.ansText])')
    print('generated', len(gen), 'bad', [g for g in gen if g[1] is None and g[0] not in ('clock','cal')], [g for g in gen if 'NaN' in str(g[3]) or 'undefined' in str(g[3]) or 'Infinity' in str(g[3])])
    import random
    for g in random.sample(gen, 10): print('  ', g[0], '|', g[2][:85], '=>', g[3])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    pg.click('#tabs [data-tab="which"]')
    for i in range(15): pg.click('.wo >> nth=0'); pg.click('#wNext')
    pg.click('#tabs [data-tab="seat"]'); pg.click('#pzSol'); print('  seat:', pg.inner_text('#pzBox .tip')[:80])
    pg.click('[data-pz="4"]'); pg.click('#pzSol'); print('  circle:', pg.inner_text('#pzBox .tip')[:80]); pg.screenshot(path='shots2/seat_circle.png', full_page=True)
    pg.click('[data-seat="0"]'); pg.click('[data-seat="1"]'); pg.click('[data-nm="T"]'); pg.click('[data-seat="1"]'); pg.click('[data-seat="0"]'); print('  swapped clues:', pg.inner_text('#pzBox ul').replace('\n',' | '))
    pg.click('#tabs [data-tab="clock"]'); pg.click('[data-a="90"]'); print('  rv:', pg.inner_text('#rvOut').replace('\n',' | ')[:200]); pg.click('[data-see] >> nth=1'); print('  ck:', pg.inner_text('#ckOut').split('\n')[-1])
    pg.click('#tabs [data-tab="work"]'); pg.click('[data-wp="Pipe + leak (6, 9)"]'); print('  work:', pg.inner_text('#wkSteps').split('\n')[-1])
    pg.click('#tabs [data-tab="sdt"]'); pg.select_option('#mvMode', 'chase'); pg.fill('#mvT', '1') if False else None; print('  sdt:', pg.inner_text('#mvOut').replace('\n',' ')[:160])
    print('progress:', pg.inner_text('#prog').replace('\n',' '))
    m = b.new_page(viewport={'width':390,'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw)
    m.click('#tabs [data-tab="seat"]'); m.click('[data-pz="4"]'); m.click('#pzSol'); m.screenshot(path='shots2/m_seat.png', full_page=True)
    m.click('#tabs [data-tab="clock"]'); m.screenshot(path='shots2/m_clock.png', full_page=True)
    print('ERRORS', errs)
