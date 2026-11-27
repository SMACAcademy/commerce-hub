import math, os
D='/home/claude/am/tmp/ch810_svg/'
F='font-family="Inter,DejaVu Sans" font-size="10"'
# 1 dot plot
X=lambda v:70+v*30
s=[f'<svg width="640" height="120" viewBox="0 0 640 120" {F}>']
s.append(f'<line x1="{X(0)}" y1="100" x2="{X(18)}" y2="100" stroke="#1f2333"/>')
for v in range(0,19,2):
    s.append(f'<line x1="{X(v)}" y1="100" x2="{X(v)}" y2="104" stroke="#1f2333"/><text x="{X(v)}" y="115" text-anchor="middle">{v}</text>')
s.append(f'<line x1="{X(9)}" y1="8" x2="{X(9)}" y2="100" stroke="#e11d48" stroke-dasharray="4 3"/><text x="{X(9)+4}" y="10" fill="#e11d48">mean = median = 9</text>')
rows=[([1,5,9,13,17],'(i) range 16, σ = 5.66','#e11d48',28),([3,6,9,12,15],'(ii) range 12, σ = 4.24','#d97706',55),([7,8,9,10,11],'(iii) range 4, σ = 1.41','#0891b2',82)]
for d,lab,c,y in rows:
    s.append(f'<line x1="{X(min(d))}" y1="{y}" x2="{X(max(d))}" y2="{y}" stroke="{c}" stroke-width="2" opacity="0.35"/>')
    for v in d: s.append(f'<circle cx="{X(v)}" cy="{y}" r="5" fill="{c}"/>')
    s.append(f'<text x="{X(18)+8}" y="{y+4}" fill="{c}" font-weight="700" font-size="9">{lab.split(" ")[0]}</text>')
    s.append(f'<text x="2" y="{y+4}" fill="{c}" font-size="9">{" ".join(lab.split(" ")[1:])}</text>')
s.append('</svg>'); open(D+'dot.svg','w').write(''.join(s))
# 2 box plot ex3
B=lambda v:25+(v-10)*5.4
mn,q1,md,q3,mx=15,22,35,50,60
s=[f'<svg width="330" height="120" viewBox="0 0 330 120" {F}>']
s.append(f'<line x1="{B(10)}" y1="92" x2="{B(65)}" y2="92" stroke="#1f2333"/>')
for v in range(10,66,5): s.append(f'<line x1="{B(v)}" y1="92" x2="{B(v)}" y2="96" stroke="#1f2333"/><text x="{B(v)}" y="107" text-anchor="middle" font-size="8.5">{v}</text>')
y0,y1=35,65
s.append(f'<line x1="{B(mn)}" y1="50" x2="{B(q1)}" y2="50" stroke="#0891b2" stroke-width="1.6"/><line x1="{B(q3)}" y1="50" x2="{B(mx)}" y2="50" stroke="#0891b2" stroke-width="1.6"/>')
s.append(f'<line x1="{B(mn)}" y1="42" x2="{B(mn)}" y2="58" stroke="#0891b2" stroke-width="1.6"/><line x1="{B(mx)}" y1="42" x2="{B(mx)}" y2="58" stroke="#0891b2" stroke-width="1.6"/>')
s.append(f'<rect x="{B(q1)}" y="{y0}" width="{B(q3)-B(q1)}" height="{y1-y0}" fill="#e6f8fc" stroke="#0891b2" stroke-width="1.6"/>')
s.append(f'<line x1="{B(md)}" y1="{y0}" x2="{B(md)}" y2="{y1}" stroke="#e11d48" stroke-width="2"/>')
for v,l in [(mn,'Min 15'),(q1,'Q₁ 22'.replace('₁','1')),(md,'Median 35'),(q3,'Q3 50'),(mx,'Max 60')]:
    s.append(f'<text x="{B(v)}" y="27" text-anchor="middle" font-size="9" font-weight="700">{l}</text>')
s.append(f'<text x="{(B(q1)+B(q3))/2}" y="82" text-anchor="middle" font-size="9" fill="#0891b2">IQR = 50 − 22 = 28, QD = 14</text>')
s.append('</svg>'); open(D+'box.svg','w').write(''.join(s))
# 3 ogive ex4
ub=[29.5+5*i for i in range(12)]; cf=[0,1,3,9,16,25,36,44,51,56,59,60]
OX=lambda v:42+(v-29.5)*5.0; OY=lambda c:175-c*2.5
s=[f'<svg width="330" height="205" viewBox="0 0 330 205" {F}>']
s.append(f'<line x1="{OX(29.5)}" y1="{OY(0)}" x2="{OX(86)}" y2="{OY(0)}" stroke="#1f2333"/><line x1="{OX(29.5)}" y1="{OY(0)}" x2="{OX(29.5)}" y2="{OY(64)}" stroke="#1f2333"/>')
for c in range(0,61,15): s.append(f'<line x1="{OX(29.5)-3}" y1="{OY(c)}" x2="{OX(29.5)}" y2="{OY(c)}" stroke="#1f2333"/><text x="{OX(29.5)-5}" y="{OY(c)+3}" text-anchor="end" font-size="8.5">{c}</text>')
for i,v in enumerate(ub):
    if i%2==0: s.append(f'<text x="{OX(v)}" y="{OY(0)+11}" text-anchor="middle" font-size="8">{v}</text>')
    s.append(f'<line x1="{OX(v)}" y1="{OY(0)}" x2="{OX(v)}" y2="{OY(0)+3}" stroke="#1f2333"/>')
s.append(f'<text x="{OX(57)}" y="{OY(0)+23}" text-anchor="middle" font-size="9">Upper class boundary</text>')
s.append(f'<text x="10" y="{OY(30)}" font-size="9" transform="rotate(-90 10 {OY(30)})" text-anchor="middle">Cumulative frequency</text>')
s.append('<polyline points="'+' '.join(f'{OX(v):.1f},{OY(c):.1f}' for v,c in zip(ub,cf))+'" fill="none" stroke="#0891b2" stroke-width="2"/>')
for v,c in zip(ub,cf): s.append(f'<circle cx="{OX(v):.1f}" cy="{OY(c):.1f}" r="2.3" fill="#0891b2"/>')
def xat(t):
    for i in range(1,12):
        if cf[i]>=t: return ub[i-1]+(t-cf[i-1])/(cf[i]-cf[i-1])*5
for t,lab,col in [(15,'Q1 = 48.79','#e11d48'),(30,'Median = 56.77','#7c3aed'),(45,'Q3 = 65.21','#d97706')]:
    x=xat(t); s.append(f'<polyline points="{OX(29.5)},{OY(t)} {OX(x):.1f},{OY(t)} {OX(x):.1f},{OY(0)}" fill="none" stroke="{col}" stroke-dasharray="3 2" stroke-width="1.2"/>')
    k=[15,30,45].index(t); s.append(f'<line x1="{OX(31)}" y1="{14+k*13}" x2="{OX(34)}" y2="{14+k*13}" stroke="{col}" stroke-dasharray="3 2" stroke-width="1.4"/><text x="{OX(35)}" y="{17+k*13}" fill="{col}" font-size="9" font-weight="700">{lab} (cf = {t})</text>')
    s.append(f'<text x="{OX(x)+2:.1f}" y="{OY(0)-3}" fill="{col}" font-size="8" font-weight="700">{["Q1","M","Q3"][k]}</text>')
s.append('</svg>'); open(D+'ogive.svg','w').write(''.join(s))
print([round(xat(t),2) for t in (15,30,45)])
# 4 low/high SD curves
NX=lambda v:20+(v+4)*36; NY=lambda p:118-p*140
def path(sig):
    pts=[]
    for i in range(0,161):
        v=-4+i*0.05; p=math.exp(-v*v/(2*sig*sig))/(sig*math.sqrt(2*math.pi)); pts.append(f'{NX(v):.1f},{NY(p):.1f}')
    return 'M'+' L'.join(pts)
s=[f'<svg width="330" height="140" viewBox="0 0 330 140" {F}>']
s.append(f'<path d="{path(1.6)} Z" fill="#0891b2" fill-opacity="0.35" stroke="#0891b2" stroke-width="1.5"/>')
s.append(f'<path d="{path(0.55)} Z" fill="#e11d48" fill-opacity="0.25" stroke="#e11d48" stroke-width="1.5"/>')
s.append(f'<line x1="{NX(-4)}" y1="120" x2="{NX(4)}" y2="120" stroke="#1f2333"/><line x1="{NX(0)}" y1="120" x2="{NX(0)}" y2="124" stroke="#1f2333"/><text x="{NX(0)}" y="134" text-anchor="middle">mean</text>')
s.append(f'<text x="{NX(0.55)+6}" y="32" fill="#e11d48" font-weight="700">Low SD: clustered, reliable</text>')
s.append(f'<text x="{NX(1.5)}" y="88" fill="#0891b2" font-weight="700">High SD: spread out</text>')
s.append('</svg>'); open(D+'sd.svg','w').write(''.join(s))
print(NY(1/(0.55*math.sqrt(2*math.pi))))
