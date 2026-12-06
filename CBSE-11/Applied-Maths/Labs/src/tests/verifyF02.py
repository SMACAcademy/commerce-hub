"""F2 worked-example dropdowns: recompute every example with SymPy from its own `chk` (the problem written in Python),
independently of the lab's steps, and check that the answer printed in the last step matches.
Run by testF02.py with a Python that has SymPy (the Anaconda one on this machine):  python verifyF02.py shotsF02/xb.json
chk forms: {n, v} one number · {nl: [...], v: [...]} several numbers · {b, s} a true comparison whose answer s is shown.
A percentage may be keyed as a fraction (v = 0.16 for "16%"): the last step may show v or 100 v."""
import json, re, sys
import sympy as sp

x, y = sp.symbols('x y', real=True)
NS = {k: getattr(sp, k) for k in dir(sp) if not k.startswith('_')}
NS.update(x=x, y=y)

def text(h): return re.sub(r'<[a-zA-Z/][^>]*>', '', h).replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&')

def nums(s):
    t = re.sub(r'(?<=\d),(?=\d{2,3})', '', text(s)).replace('−', '-')
    return [float(m) for m in re.findall(r'-?\d+(?:\.\d+)?', t)]

def near(a, b, rel=1e-5, ab=1e-9): return abs(a - b) <= max(ab, rel * max(1, abs(b)))
def shown(v, last): return any(near(n, v, 1e-3, 1e-3) or near(n, 100 * v, 1e-3, 1e-3) or near(n, abs(v), 1e-3, 1e-3) for n in nums(last))

def check(it):
    c, last = it['chk'], it['steps'][-1]
    if 'n' in c or 'nl' in c:
        exprs, keys = ([c['n']], [c['v']]) if 'n' in c else (c['nl'], c['v'])
        if len(exprs) != len(keys): return 'nl and v lengths differ'
        for e, v in zip(exprs, keys):
            val = float(sp.N(eval(e, NS), 15))
            if not near(val, v): return f'{e} = {val} ≠ key {v}'
            if not shown(v, last): return f'answer {v} not shown in "{text(last)}"'
    elif 'b' in c:
        if eval(c['b'], NS) is not sp.true and eval(c['b'], NS) is not True: return f"{c['b']} is false"
        if c['s'] not in text(last): return f'"{c["s"]}" not in the last step'
    else:
        return 'no recognised chk'
    return None

if __name__ == '__main__':
    items = json.load(open(sys.argv[1], encoding='utf-8'))
    probs = []
    for it in items:
        try: e = check(it)
        except Exception as ex: e = 'ERROR ' + repr(ex)[:120]
        if e: probs.append((it['sec'], it['t'], e))
    print('examples verified', len(items), '· problems', probs)
