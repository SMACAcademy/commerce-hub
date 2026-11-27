import re,sys
from figs7 import F
for name in sys.argv[1:]:
    s=open(f'ch07_{name}.src.html').read()
    s=re.sub(r'\{\{(\w+)\}\}',lambda m:F[m.group(1)],s)
    s=re.sub(r'<!--.*?-->','',s)
    assert '{{' not in s
    s=s.replace('<div class="two">','<div class="two" style="align-items:start">')
    open(f'/home/claude/am/frag/ch07_{name}.html','w').write(s)
    print(name,len(s))
