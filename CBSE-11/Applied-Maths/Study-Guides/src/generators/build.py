import json,re,sys,glob,os
S={}
for f in ('svg11.json','svg12.json'): S.update(json.load(open(f)))
for src in glob.glob('ch1[12]_*.src.html'):
    t=open(src).read()
    t=re.sub(r'\{\{(\w+)\}\}',lambda m:S[m.group(1)],t)
    out='/home/claude/am/frag/'+os.path.basename(src).replace('.src','')
    open(out,'w').write(t); print('wrote',out)
