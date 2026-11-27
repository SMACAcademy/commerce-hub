import numpy as np, json
exec(open('svgs.py').read().split("rng=np.random")[0])  # panel()
src=open('svgs.py').read()
i=src.index('def bigplot'); j=src.index("out['ex1']")
exec(src[i:j])
out={}
# 1 least squares
x=[2,3,1,5,6,4];y=[4,5,3,4,6,2];a,b=2.8,12/35
def ex(X,Y):
    s=''
    for xi,yi in zip(x,y):
        yh=a+b*xi; c='#059669' if yi>yh else '#d97706'
        s+=f'<line x1="{X(xi):.1f}" y1="{Y(yi):.1f}" x2="{X(xi):.1f}" y2="{Y(yh):.1f}" stroke="{c}" stroke-width="2"/>'
        s+=f'<circle cx="{X(xi):.1f}" cy="{Y(yh):.1f}" r="2" fill="#fff" stroke="#e11d48"/>'
    s+=f'<text x="{X(3)+5:.1f}" y="{Y(4.6):.1f}" font-size="9" fill="#059669" font-weight="700">e = +1.17 (above)</text>'
    s+=f'<text x="{X(4)+5:.1f}" y="{Y(2.6):.1f}" font-size="9" fill="#b45309" font-weight="700">e = −2.17 (below)</text>'
    s+=f'<text x="{X(4.3):.1f}" y="{Y(6.6):.1f}" font-size="9.5" fill="#e11d48" font-weight="700">Ŷ = 2.8 + 0.343X</text>'
    return s
out['ls']=bigplot(x,y,W=320,H=210,xr=(0,7),yr=(0,7),xt=range(0,8),yt=range(0,8),xl='X',yl='Y',line=((0,2.8),(7,2.8+7*b)),extra=ex)
# 2 regression line panels
def lines(W,H,title,sub,kind):
    cx,cy=W/2,(H-30)/2+6
    s=[f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" {FONT}>',f'<rect x="0.5" y="0.5" width="{W-1}" height="{H-1}" rx="8" fill="#fff" stroke="#cbd5e1"/>']
    s.append(f'<line x1="14" y1="{H-30}" x2="{W-8}" y2="{H-30}" stroke="{AX}"/><line x1="14" y1="{H-30}" x2="14" y2="8" stroke="{AX}"/>')
    L=55
    def seg(m,col,lab,dx_lab,dy_lab,dash=''):
        # line through (cx,cy) with slope m (screen: up positive)
        import math
        if m is None: x1=x2=cx; y1,y2=cy-L,cy+L
        else:
            t=math.atan(m); x1,y1=cx-L*math.cos(t),cy+L*math.sin(t); x2,y2=cx+L*math.cos(t),cy-L*math.sin(t)
        return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{col}" stroke-width="1.8" {dash}/><text x="{x2+dx_lab:.1f}" y="{y2+dy_lab:.1f}" font-size="8.5" fill="{col}" font-weight="700">{lab}</text>'
    if kind=='coin':
        s.append(seg(0.8,'#e11d48','',0,0)); s.append(seg(0.8,'#2563eb','Y on X = X on Y',-80,-6,'stroke-dasharray="5 4"'))
    elif kind=='mid':
        s.append(seg(0.45,'#e11d48','Y on X',-8,-4)); s.append(seg(1/0.45,'#2563eb','X on Y',4,8))
    else:
        s.append(seg(0,'#e11d48','Y = Ȳ',-14,-5)); s.append(seg(None,'#2563eb','X = X̄',4,8))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="3.2" fill="#1f2333"/><text x="{cx+5}" y="{cy+13}" font-size="8.5" fill="#1f2333">(X̄, Ȳ)</text>')
    s.append(f'<text x="{W/2}" y="{H-15}" font-size="9.5" font-weight="700" fill="#1f2333" text-anchor="middle">{title}</text><text x="{W/2}" y="{H-4}" font-size="8.5" fill="#0e7490" text-anchor="middle">{sub}</text></svg>')
    return ''.join(s)
out['coin']=lines(200,170,'r = ±1','lines coincide','coin')
out['mid']=lines(200,170,'0 < |r| < 1','lines cut at (X̄, Ȳ)','mid')
out['perp']=lines(200,170,'r = 0','lines perpendicular','perp')
# 3 rent
g=np.random.default_rng(3); ix=np.array([150,185,190,200,200,235,235,240,250,270,285,290,300,300]); ry=0.3*(ix-50)+np.array([3,-6,5,-3,2,6,-4,4,-2,-5,7,-3,4,-1])
def ex2(X,Y):
    return (f'<line x1="{X(100)}" y1="{Y(15)}" x2="{X(150)}" y2="{Y(15)}" stroke="#7c3aed" stroke-dasharray="3 2"/>'
            f'<line x1="{X(150)}" y1="{Y(15)}" x2="{X(150)}" y2="{Y(30)}" stroke="#7c3aed" stroke-dasharray="3 2"/>'
            f'<text x="{X(125)}" y="{Y(15)+11}" font-size="8.5" fill="#7c3aed" text-anchor="middle">Δx = 50</text>'
            f'<text x="{X(150)+4}" y="{Y(22)}" font-size="8.5" fill="#7c3aed">Δy = 15</text>'
            f'<circle cx="{X(100)}" cy="{Y(15)}" r="2.5" fill="#7c3aed"/><circle cx="{X(150)}" cy="{Y(30)}" r="2.5" fill="#7c3aed"/>'
            f'<text x="{X(60)}" y="{Y(70)}" font-size="9" fill="#e11d48" font-weight="700">slope = 15/50 = 0.3</text>')
out['rent']=bigplot(ix,ry,W=320,H=200,xr=(0,320),yr=(0,90),xt=range(0,301,50),yt=range(0,91,25),xl="Income per month x (₹ '000)",yl="Rent y (₹ '000)",line=((50,0),(310,78)),extra=ex2)
# 4 elephant
g=np.random.default_rng(9); ex_=np.array([2,4,5,7,9,10,12,14,15,17,19]); ey=3+0.175*ex_+g.normal(0,0.35,len(ex_))
def ex3(X,Y):
    return (f'<circle cx="{X(0)}" cy="{Y(3)}" r="4" fill="none" stroke="#7c3aed" stroke-width="2"/>'
            f'<text x="{X(0)+8}" y="{Y(3)+14}" font-size="8.5" fill="#7c3aed" font-weight="700">intercept a = 3 ft (x = 0, birth)</text>'
            f'<text x="{X(7)}" y="{Y(7.3)}" font-size="9" fill="#e11d48" font-weight="700">y = 3 + 0.175x</text>')
out['eleph']=bigplot(ex_,ey,W=320,H=190,xr=(0,20),yr=(0,8),xt=range(0,21,5),yt=range(0,9,2),xl='Age x (years)',yl='Shoulder height y (ft)',line=((0,3),(20,6.5)),extra=ex3)
json.dump(out,open('svg12.json','w'))
print(ix, np.round(ry,1))
