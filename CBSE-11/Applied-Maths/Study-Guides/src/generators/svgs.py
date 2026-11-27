import numpy as np, json
FONT='font-family="Inter,DejaVu Sans,sans-serif"'
AX='#334155'; PT='#0891b2'; LN='#e11d48'
def panel(xs,ys,W=150,H=118,line=None,title='',sub='',xr=None,yr=None,ptc=PT,curve=None):
    # plotting area
    L,R,T,B=16,8,8,30
    xr=xr or (min(xs),max(xs)); yr=yr or (min(ys),max(ys))
    def X(v): return L+6+(v-xr[0])/(xr[1]-xr[0])*(W-L-R-12)
    def Y(v): return H-B-6-(v-yr[0])/(yr[1]-yr[0])*(H-T-B-12)
    s=[f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" {FONT}>',
       f'<rect x="0.5" y="0.5" width="{W-1}" height="{H-1}" rx="8" fill="#ffffff" stroke="#cbd5e1"/>',
       f'<line x1="{L}" y1="{H-B}" x2="{W-R}" y2="{H-B}" stroke="{AX}" stroke-width="1.2"/>',
       f'<line x1="{L}" y1="{H-B}" x2="{L}" y2="{T}" stroke="{AX}" stroke-width="1.2"/>',
       f'<text x="{W-R-2}" y="{H-B+10}" font-size="8" fill="{AX}" text-anchor="end">X</text>',
       f'<text x="{L-9}" y="{T+6}" font-size="8" fill="{AX}">Y</text>',
       f'<text x="{L-9}" y="{H-B+10}" font-size="8" fill="{AX}">O</text>']
    if line:
        (x1,y1),(x2,y2)=line
        s.append(f'<line x1="{X(x1):.1f}" y1="{Y(y1):.1f}" x2="{X(x2):.1f}" y2="{Y(y2):.1f}" stroke="{LN}" stroke-width="1.3" stroke-dasharray="4 2"/>')
    if curve:
        pts=' '.join(f'{X(a):.1f},{Y(b):.1f}' for a,b in curve)
        s.append(f'<polyline points="{pts}" fill="none" stroke="{LN}" stroke-width="1.2" stroke-dasharray="4 2"/>')
    for a,b in zip(xs,ys):
        s.append(f'<circle cx="{X(a):.1f}" cy="{Y(b):.1f}" r="2.6" fill="{ptc}"/>')
    s.append(f'<text x="{W/2}" y="{H-14}" font-size="9.5" font-weight="700" fill="#1f2333" text-anchor="middle">{title}</text>')
    s.append(f'<text x="{W/2}" y="{H-4}" font-size="8.5" fill="#0e7490" text-anchor="middle">{sub}</text>')
    s.append('</svg>')
    return ''.join(s)
rng=np.random.default_rng(7)
out={}
x=np.linspace(1,10,9)
out['perfpos']=panel(x,2*x+1,line=((0.5,2),(10.5,22)),title='Perfect positive',sub='r = +1',xr=(0,11),yr=(0,23))
out['perfneg']=panel(x,22-2*x,line=((0.5,21),(10.5,1)),title='Perfect negative',sub='r = −1',xr=(0,11),yr=(0,23))
def noisy(sign,sd,n=14,seed=1):
    g=np.random.default_rng(seed); xx=np.sort(g.uniform(1,10,n)); yy=(2*xx+1 if sign>0 else 22-2*xx)+g.normal(0,sd,n); return xx,yy
for nm,sg,sd,t,seed in [('highpos',1,1.0,'High degree +',3),('lowpos',1,6,'Low degree +',12),('highneg',-1,1.0,'High degree −',3),('lowneg',-1,6,'Low degree −',13)]:
    xx,yy=noisy(sg,sd,seed=seed); r=np.corrcoef(xx,yy)[0,1]
    ln=((0.5,2),(10.5,22)) if sg>0 else ((0.5,21),(10.5,1))
    out[nm]=panel(xx,yy,line=ln,title=t,sub=f'r ≈ {r:+.2f}'.replace('-','−'),xr=(0,11),yr=(-4,27))
    print(nm,r)
# zero: cloud
g=np.random.default_rng(4); ang=g.uniform(0,2*np.pi,40); rad=np.sqrt(g.uniform(0,1,40))
cx,cy=5+4*rad*np.cos(ang),10+8*rad*np.sin(ang)
print('cloud',np.corrcoef(cx,cy)[0,1])
out['zero']=panel(cx,cy,title='No correlation',sub=f'r ≈ {np.corrcoef(cx,cy)[0,1]:.2f} (no trend)'.replace('-','−'),xr=(0,10),yr=(0,20))
ux=np.linspace(1,9,13); uy=(ux-5)**2+2
print('U',np.corrcoef(ux,uy)[0,1])
out['ushape']=panel(ux,uy,title='U-shaped (non-linear)',sub='r = 0 but y depends on x!',xr=(0,10),yr=(0,20),curve=[(t,(t-5)**2+2) for t in np.linspace(1,9,30)])
# Ex1 big plot
def bigplot(xs,ys,W=300,H=200,xr=(0,80),yr=(0,600),xt=range(0,81,10),yt=range(0,601,100),xl='X',yl='Y',line=None,extra=''):
    L,R,T,B=40,12,12,32
    def X(v): return L+(v-xr[0])/(xr[1]-xr[0])*(W-L-R)
    def Y(v): return H-B-(v-yr[0])/(yr[1]-yr[0])*(H-T-B)
    s=[f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" {FONT}>',f'<rect x="0.5" y="0.5" width="{W-1}" height="{H-1}" rx="8" fill="#fff" stroke="#cbd5e1"/>']
    for t in xt: s.append(f'<line x1="{X(t):.1f}" y1="{T}" x2="{X(t):.1f}" y2="{H-B}" stroke="#eef2f7"/><text x="{X(t):.1f}" y="{H-B+11}" font-size="8" text-anchor="middle" fill="{AX}">{t}</text>')
    for t in yt: s.append(f'<line x1="{L}" y1="{Y(t):.1f}" x2="{W-R}" y2="{Y(t):.1f}" stroke="#eef2f7"/><text x="{L-4}" y="{Y(t)+3:.1f}" font-size="8" text-anchor="end" fill="{AX}">{t}</text>')
    s.append(f'<line x1="{L}" y1="{H-B}" x2="{W-R}" y2="{H-B}" stroke="{AX}" stroke-width="1.2"/><line x1="{L}" y1="{H-B}" x2="{L}" y2="{T}" stroke="{AX}" stroke-width="1.2"/>')
    s.append(f'<text x="{(L+W-R)/2}" y="{H-6}" font-size="9" text-anchor="middle" fill="{AX}">{xl}</text>')
    s.append(f'<text x="11" y="{(T+H-B)/2}" font-size="9" text-anchor="middle" fill="{AX}" transform="rotate(-90 11 {(T+H-B)/2})">{yl}</text>')
    if line:
        (x1,y1),(x2,y2)=line; s.append(f'<line x1="{X(x1):.1f}" y1="{Y(y1):.1f}" x2="{X(x2):.1f}" y2="{Y(y2):.1f}" stroke="{LN}" stroke-width="1.4"/>')
    for a,b in zip(xs,ys): s.append(f'<circle cx="{X(a):.1f}" cy="{Y(b):.1f}" r="3" fill="{PT}"/>')
    s.append(extra(X,Y) if callable(extra) else extra)
    s.append('</svg>'); return ''.join(s)
out['ex1']=bigplot([10,20,30,40,50,60,70],[80,160,240,320,400,480,560],line=((5,40),(75,600)))
# horizontal line (AR ex14)
out['flat']=panel([3,4,5,6.5],[10,10,10,10],line=((0.5,10),(10,10)),title='Points on a horizontal line',sub='Y does not change with X',xr=(0,10),yr=(0,20))
# r number line
W=650;H=70
def P(v): return 40+(v+1)/2*(W-80)
s=[f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" {FONT}>',
   f'<defs><linearGradient id="gr" x1="0" x2="1"><stop offset="0" stop-color="#e11d48"/><stop offset="0.5" stop-color="#cbd5e1"/><stop offset="1" stop-color="#059669"/></linearGradient></defs>',
   f'<rect x="{P(-1)}" y="24" width="{P(1)-P(-1)}" height="8" rx="4" fill="url(#gr)"/>']
for v,lab in [(-1,'−1'),(-0.75,'−0.75'),(-0.5,'−0.5'),(-0.25,'−0.25'),(0,'0'),(0.25,'0.25'),(0.5,'0.5'),(0.75,'0.75'),(1,'+1')]:
    s.append(f'<line x1="{P(v)}" y1="20" x2="{P(v)}" y2="36" stroke="#1f2333" stroke-width="1.2"/><text x="{P(v)}" y="15" font-size="9" text-anchor="middle" fill="#1f2333">{lab}</text>')
for k,(v,t) in enumerate([(-1,'Perfect −ve'),(-0.87,'High −ve'),(-0.62,'Moderate −ve'),(-0.37,'Low −ve'),(-0.12,'Very low −ve'),(0,'No correlation'),(0.12,'Very low +ve'),(0.37,'Low +ve'),(0.62,'Moderate +ve'),(0.87,'High +ve'),(1,'Perfect +ve')]):
    c="#be123c" if v<0 else ("#475569" if v==0 else "#047857")
    y=50 if k%2==0 else 63
    s.append(f'<text x="{P(v)}" y="{y}" font-size="8.5" text-anchor="middle" fill="{c}" font-weight="600">{t}</text>')
    if v not in (-1,0,1): s.append(f'<line x1="{P(v)}" y1="33" x2="{P(v)}" y2="{y-8}" stroke="{c}" stroke-width="0.6" stroke-dasharray="1 1"/>')
s.append('</svg>'); out['rline']=''.join(s)
json.dump(out,open('/tmp/claude-0/-home-claude/385d873e-0034-523c-b9dc-6b09f673aca8/scratchpad/svg11.json','w'))
