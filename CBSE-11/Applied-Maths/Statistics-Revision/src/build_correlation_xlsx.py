from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.chart import ScatterChart, Reference, Series
from openpyxl.chart.marker import Marker
from openpyxl.formatting.rule import CellIsRule, FormulaRule

F='Arial'
def font(**k): return Font(name=F, **k)
H=PatternFill('solid',fgColor='1F4E79'); HF=font(bold=True,color='FFFFFF')
TITLE=font(bold=True,size=14,color='1F4E79'); SUB=font(italic=True,size=9,color='595959')
INP=font(color='0000FF'); BOLD=font(bold=True)
YEL=PatternFill('solid',fgColor='FFF2CC'); POS=PatternFill('solid',fgColor='E2F0D9'); NEG=PatternFill('solid',fgColor='FBE5D6'); NEU=PatternFill('solid',fgColor='EDEDED')
thin=Side(style='thin',color='BFBFBF'); BOX=Border(left=thin,right=thin,top=thin,bottom=thin)
CEN=Alignment(horizontal='center',vertical='center'); WRAP=Alignment(wrap_text=True,vertical='top')

def head(ws,row,col,vals):
    for i,v in enumerate(vals):
        c=ws.cell(row,col+i,v); c.fill=H; c.font=HF; c.alignment=CEN; c.border=BOX
def cell(ws,r,c,v,f=None,fill=None,fmt=None,al=None):
    x=ws.cell(r,c,v); x.font=f or font(); x.border=BOX
    if fill: x.fill=fill
    if fmt: x.number_format=fmt
    if al: x.alignment=al
    return x
def degree(ref):
    r=f"ROUND({ref},4)"
    return (f'=IF(ABS({r})=1,IF({r}>0,"Perfect positive","Perfect negative"),IF({r}=0,"No correlation",'
            f'IF(ABS({r})>=0.75,"High",IF(ABS({r})>=0.5,"Moderate",IF(ABS({r})>=0.25,"Low","Very low")))&IF({r}>0," positive"," negative")))')
def colour_rules(ws,rng):
    first=rng.split(':')[0]
    ws.conditional_formatting.add(rng,FormulaRule(formula=[f'ISNUMBER(SEARCH("positive",{first}))'],fill=POS))
    ws.conditional_formatting.add(rng,FormulaRule(formula=[f'ISNUMBER(SEARCH("negative",{first}))'],fill=NEG))
    ws.conditional_formatting.add(rng,FormulaRule(formula=[f'ISNUMBER(SEARCH("No corr",{first}))'],fill=NEU))

wb=Workbook()
# ---------------- Sheet 1: Range & degrees ----------------
ws=wb.active; ws.title='Range & Degrees'
ws['A1']='Correlation coefficients: range and meaning'; ws['A1'].font=TITLE
ws['A2']='Both Karl Pearson r and Spearman rs lie between −1 and +1. Sign = direction, size = strength.'; ws['A2'].font=SUB
head(ws,4,1,['Range of r','','Degree','Direction','What it means'])
bands=[('+1','exactly','Perfect','Positive','All points on a rising straight line / both rankings identical'),
 ('+0.75 to','below +1','High','Positive','Strong tendency to rise together'),
 ('+0.50 to','below +0.75','Moderate','Positive','Clear but loose upward trend'),
 ('+0.25 to','below +0.50','Low','Positive','Weak upward tendency'),
 ('above 0 to','below +0.25','Very low','Positive','Hardly any link'),
 ('0','exactly','No correlation','—','No linear relationship (a curved link can still exist)'),
 ('above −0.25 to','below 0','Very low','Negative','Hardly any link'),
 ('above −0.50 to','−0.25','Low','Negative','Weak downward tendency'),
 ('above −0.75 to','−0.50','Moderate','Negative','Clear but loose: one rises, other falls'),
 ('above −1 to','−0.75','High','Negative','Strong opposite movement'),
 ('−1','exactly','Perfect','Negative','All points on a falling straight line / rankings exactly reversed')]
for i,(a,b,d,dirn,m) in enumerate(bands):
    r=5+i; fill=POS if dirn=='Positive' else NEG if dirn=='Negative' else NEU
    for j,v in enumerate([a,b,d,dirn,m]):
        cell(ws,r,1+j,v,fill=fill)
ws['A17']='Bands are the commonly used guide; the textbook describes degrees in words ("very high", "very low").'; ws['A17'].font=SUB
ws['A19']='Try it: classify any value'; ws['A19'].font=font(bold=True,size=12,color='1F4E79')
cell(ws,20,1,'Enter r or rs →',BOLD); x=cell(ws,20,2,-0.62,INP,YEL,'0.00'); 
ws['C20']=degree('B20'); ws['C20'].font=BOLD; ws['C20'].border=BOX
ws.merge_cells('C20:E20'); colour_rules(ws,'C20:E20')
ws['A21']='Edit the blue cell (yellow fill). Values outside −1 to +1 are impossible — recheck your working.'; ws['A21'].font=SUB
ws['C22']='=IF(ABS(B20)>1,"⚠ Impossible value: |r| cannot exceed 1","")'; ws['C22'].font=font(bold=True,color='C00000')
for c,w in zip('ABCDE',[17,13,18,12,62]): ws.column_dimensions[c].width=w

# ---------------- Sheet 2: Spearman ----------------
ws=wb.create_sheet('Spearman')
ws['A1']="Spearman's rank correlation: rs = 1 − 6Σd² / [n(n² − 1)]"; ws['A1'].font=TITLE
ws['A2']='Two judges rank the same 5 contestants (P to T). d = Rank A − Rank B. Blue cells are inputs; change Judge B ranks to see rs change.'; ws['A2'].font=SUB
cases=[('Identical order',[1,2,3,4,5]),('Nearly the same',[2,1,4,3,5]),('No pattern',[2,5,3,1,4]),('Nearly reversed',[4,5,2,3,1]),('Fully reversed',[5,4,3,2,1])]
row=4; summary=[]
for name,rb in cases:
    ws.cell(row,1,f'Case: {name}').font=font(bold=True,size=11,color='1F4E79')
    head(ws,row+1,1,['Contestant','Rank by Judge A','Rank by Judge B','d = A − B','d²'])
    top=row+2
    for i,b in enumerate(rb):
        r=top+i
        cell(ws,r,1,'PQRST'[i],al=CEN); cell(ws,r,2,i+1,INP,al=CEN); cell(ws,r,3,b,INP,al=CEN)
        cell(ws,r,4,f'=B{r}-C{r}',al=CEN); cell(ws,r,5,f'=D{r}^2',al=CEN)
    bot=top+4
    cell(ws,bot+1,4,'Σd ='); cell(ws,bot+1,5,f'=SUM(D{top}:D{bot})',al=CEN)
    cell(ws,bot+2,4,'Σd² ='); cell(ws,bot+2,5,f'=SUM(E{top}:E{bot})',BOLD,al=CEN)
    cell(ws,bot+3,4,'n ='); cell(ws,bot+3,5,f'=COUNT(B{top}:B{bot})',al=CEN)
    cell(ws,bot+4,4,'rs ='); cell(ws,bot+4,5,f'=1-6*E{bot+2}/(E{bot+3}*(E{bot+3}^2-1))',BOLD,fmt='+0.00;−0.00;0.00',al=CEN)
    cell(ws,bot+5,4,'Degree'); c=ws.cell(bot+5,5,degree(f'E{bot+4}')); c.font=BOLD; c.border=BOX
    colour_rules(ws,f'E{bot+5}:E{bot+5}')
    ws.cell(bot+1,1,'Check: Σd must be 0').font=SUB
    summary.append((name,f'E{bot+2}',f'E{bot+4}',f'E{bot+5}'))
    row=bot+7
ws.cell(row,1,'Summary of the five cases').font=font(bold=True,size=12,color='1F4E79')
head(ws,row+1,1,['Case','Σd²','rs','Degree'])
for i,(n,a,b,c) in enumerate(summary):
    r=row+2+i; cell(ws,r,1,n); cell(ws,r,2,f'={a}',al=CEN); cell(ws,r,3,f'={b}',fmt='+0.00;−0.00;0.00',al=CEN); x=cell(ws,r,4,f'={c}')
colour_rules(ws,f'D{row+2}:D{row+6}')
r=row+8
notes=['For n = 5: Σd² = 0 gives rs = +1; Σd² = 20 = n(n²−1)/6 gives rs = 0; Σd² = 40 = n(n²−1)/3 gives rs = −1 (the maximum).',
 'Tied ranks: give each tied item the average rank, and add m(m² − 1)/12 to Σd² for every group of m ties.',
 'Use Spearman for qualitative data (beauty, honesty, preference) or when extreme values would distort Pearson r.']
ws.cell(r,1,'Remember').font=BOLD
for i,t in enumerate(notes): ws.cell(r+1+i,1,'• '+t).font=font()
for c,w in zip('ABCDE',[24,17,17,18,22]): ws.column_dimensions[c].width=w

# ---------------- Sheet 3: Pearson ----------------
ws=wb.create_sheet('Pearson')
ws['A1']="Karl Pearson's r = [nΣxy − ΣxΣy] / √{[nΣx² − (Σx)²][nΣy² − (Σy)²]}"; ws['A1'].font=TITLE
ws['A2']='Six example datasets (x = 1 to 6). r is computed twice: by the formula above and by Excel CORREL — they always agree. Blue cells are inputs.'; ws['A2'].font=SUB
sets=[('Perfect positive','Fixed rate: hours worked vs pay',[3,5,7,9,11,13]),
 ('High positive','Study hours vs marks',[3,4,8,7,11,12]),
 ('Moderate positive','Height vs weight',[4,9,5,10,8,12]),
 ('Zero (U-shape)','Curved link: r misses it',[9,4,1,1,4,9]),
 ('Moderate negative','Car age vs resale value',[11,6,10,5,7,3]),
 ('Perfect negative','Km driven vs fuel left',[12,10,8,6,4,2])]
head(ws,4,1,['Example','x']+[s[0] for s in sets])
cell(ws,5,1,'Real-life idea',BOLD); cell(ws,5,2,'')
for j,s in enumerate(sets): cell(ws,5,3+j,s[1],font(italic=True,size=9),al=WRAP)
ws.row_dimensions[5].height=28
for i in range(6):
    r=6+i; cell(ws,r,1,f'Point {i+1}'); cell(ws,r,2,i+1,INP,al=CEN)
    for j,s in enumerate(sets): cell(ws,r,3+j,s[2][i],INP,al=CEN)
from openpyxl.utils import get_column_letter as L
labels=['n','Σx','Σy','Σxy','Σx²','Σy²','r (formula)','r (CORREL)','Degree','r² (variation explained)']
for k,lab in enumerate(labels): cell(ws,13+k,1,lab,BOLD)
for j in range(len(sets)):
    c=L(3+j); y=f'{c}6:{c}11'; xr='$B$6:$B$11'
    f=[f'=COUNT({y})',f'=SUM({xr})',f'=SUM({y})',f'=SUMPRODUCT({xr},{y})',f'=SUMSQ({xr})',f'=SUMSQ({y})',
       f'=({c}13*{c}16-{c}14*{c}15)/SQRT(({c}13*{c}17-{c}14^2)*({c}13*{c}18-{c}15^2))',f'=CORREL({xr},{y})',degree(f'{c}19'),f'={c}20^2']
    for k,fx in enumerate(f):
        fmt='+0.00;−0.00;0.00' if k in (6,7) else ('0%' if k==9 else None)
        cell(ws,13+k,3+j,fx,BOLD if k in (6,7,8) else None,fmt=fmt,al=CEN)
colour_rules(ws,'C21:H21')
for c in 'CDEFGH': ws.column_dimensions[c].width=19
ws.column_dimensions['A'].width=24; ws.column_dimensions['B'].width=6
ws['A24']='Note: the U-shape gives r = 0 although y clearly depends on x — r only measures STRAIGHT-LINE (linear) correlation.'; ws['A24'].font=font(bold=True,color='C00000')
# charts
for j,s in enumerate(sets):
    ch=ScatterChart(); ch.title=f'{s[0]}'; ch.style=13; ch.legend=None
    ch.x_axis.title='x'; ch.y_axis.title='y'; ch.height=6.2; ch.width=8.6
    ch.x_axis.scaling.min=0; ch.x_axis.scaling.max=7; ch.y_axis.scaling.min=0; ch.y_axis.scaling.max=14
    ch.x_axis.delete=False; ch.y_axis.delete=False
    xs=Reference(ws,min_col=2,min_row=6,max_row=11); ys=Reference(ws,min_col=3+j,min_row=6,max_row=11)
    se=Series(ys,xs,title=s[0]); se.marker=Marker(symbol='circle',size=8); se.graphicalProperties.line.noFill=True
    col='1D9E75' if 'positive' in s[0] else ('D85A30' if 'negative' in s[0] else '888780')
    se.marker.graphicalProperties.solidFill=col; se.marker.graphicalProperties.line.solidFill=col
    ch.series.append(se)
    ws.add_chart(ch, f'{"AEI"[j%3]}{26+(j//3)*13}')

# ---------------- Sheet 4: Compare ----------------
ws=wb.create_sheet('Compare & Remember')
ws['A1']='Karl Pearson r vs Spearman rs'; ws['A1'].font=TITLE
head(ws,3,1,['Point','Karl Pearson r','Spearman rs'])
rows=[('Range','−1 ≤ r ≤ +1','−1 ≤ rs ≤ +1'),('Uses','Actual values','Ranks only'),
 ('Measures','How closely points fit a straight line','How far two rankings agree'),
 ('Best for','Measurable data (marks, height, price)','Qualitative data, or data with extreme values'),
 ('+1 means','All points on a rising straight line','Both rankings identical'),
 ('−1 means','All points on a falling straight line','One ranking exactly reverses the other'),
 ('0 means','No LINEAR relationship','No agreement between rankings'),
 ('Formula','Cov(x,y) / (σx σy)','1 − 6Σd² / [n(n² − 1)]'),('Excel','CORREL(range1, range2)','CORREL(rank range1, rank range2)')]
for i,rw in enumerate(rows):
    for j,v in enumerate(rw): cell(ws,4+i,1+j,v,BOLD if j==0 else None,al=WRAP)
ws['A15']='Points to remember'; ws['A15'].font=font(bold=True,size=12,color='1F4E79')
pts=['r has no units and does not change if you add a constant to every value or scale by a positive number (cm→inches, kg→pounds).',
 'r² = share of variation explained: r = 0.8 → r² = 0.64 → 64% of the variation in y is explained by x.',
 'Correlation ≠ causation: ice-cream sales and drowning cases rise together because both rise in summer (spurious correlation).',
 'Sign shows direction, size shows strength: r = −0.9 is STRONGER than r = +0.6.',
 'A value above +1 or below −1 means a calculation mistake. In Spearman, Σd must always be 0.']
for i,t in enumerate(pts):
    c=ws.cell(16+i,1,'• '+t); c.font=font(); ws.merge_cells(start_row=16+i,start_column=1,end_row=16+i,end_column=3); c.alignment=WRAP; ws.row_dimensions[16+i].height=30
for c,w in zip('ABC',[16,44,44]): ws.column_dimensions[c].width=w
for s in wb.worksheets: s.sheet_view.showGridLines=False
wb.save('Correlation_Pearson_vs_Spearman.xlsx')
