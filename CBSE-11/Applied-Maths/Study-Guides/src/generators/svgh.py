"""SVG helpers for ch3-5 fragments (prefix ids with ch35)."""
import itertools
_id = itertools.count(1)
FONT = 'font-family="Inter,DejaVu Sans,sans-serif"'
ROSE = '#e11d48'; BLUE = '#2563eb'; GREY = '#555'; FILL = '#fda4af'; FILL2 = '#93c5fd'


def fig(svg, cap):
    return f'<div class="fig">{svg}<div class="cap">{cap}</div></div>'


def numline(tmin, tmax, seg=None, points=(), w=300, h=46, ticks=None, labels=None, color=ROSE):
    """seg = (l, r, lclosed, rclosed); l/r None = infinity. points = [(v, filled)]."""
    pad = 18
    X = lambda v: pad + (v - tmin) / (tmax - tmin) * (w - 2 * pad)
    y = 22
    s = [f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" {FONT}>']
    s.append(f'<line x1="4" y1="{y}" x2="{w-4}" y2="{y}" stroke="{GREY}" stroke-width="1.2"/>')
    s.append(f'<path d="M{w-4},{y} l-7,-4 v8 z" fill="{GREY}"/><path d="M4,{y} l7,-4 v8 z" fill="{GREY}"/>')
    if ticks is None:
        ticks = list(range(int(tmin), int(tmax) + 1))
    for t in ticks:
        lab = labels.get(t, str(t)) if labels else str(t).replace('-', '−')
        s.append(f'<line x1="{X(t):.1f}" y1="{y-4}" x2="{X(t):.1f}" y2="{y+4}" stroke="{GREY}"/>')
        s.append(f'<text x="{X(t):.1f}" y="{y+17}" font-size="10" text-anchor="middle" fill="#333">{lab}</text>')
    if seg:
        l, r, lc, rc = seg
        x1 = 6 if l is None else X(l)
        x2 = w - 6 if r is None else X(r)
        s.append(f'<line x1="{x1:.1f}" y1="{y}" x2="{x2:.1f}" y2="{y}" stroke="{color}" stroke-width="4"/>')
        if l is None:
            s.append(f'<path d="M2,{y} l9,-6 v12 z" fill="{color}"/>')
        if r is None:
            s.append(f'<path d="M{w-2},{y} l-9,-6 v12 z" fill="{color}"/>')
        for v, c in ((l, lc), (r, rc)):
            if v is not None:
                s.append(f'<circle cx="{X(v):.1f}" cy="{y}" r="4.5" fill="{color if c else "#fff"}" stroke="{color}" stroke-width="2"/>')
    for v, filled in points:
        s.append(f'<circle cx="{X(v):.1f}" cy="{y}" r="4.5" fill="{color if filled else "#fff"}" stroke="{color}" stroke-width="2"/>')
    s.append('</svg>')
    return ''.join(s)


def venn2(shade, w=150, h=96, la='A', lb='B', inA=(), inB=(), inAB=(), out=(), title=None, disjoint=False, subset=False):
    """shade: union, inter, AmB, BmA, compA, compU, compI, none, AB(both A-only and B-only), A, B"""
    i = next(_id); r = 30
    if disjoint:
        ax, bx = 42, 108
    elif subset:
        ax, bx = 75, 75
    else:
        ax, bx = 58, 92
    cy = 52
    rb = 15 if subset else r
    if subset:
        bx = 80; cyb = 58
    else:
        cyb = cy
    A = f'<circle cx="{ax}" cy="{cy}" r="{r}"/>'
    B = f'<circle cx="{bx}" cy="{cyb}" r="{rb}"/>'
    s = [f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" {FONT}>',
         f'<defs><clipPath id="ch35a{i}">{A}</clipPath><clipPath id="ch35b{i}">{B}</clipPath>',
         f'<mask id="ch35ma{i}"><rect width="{w}" height="{h}" fill="#fff"/><circle cx="{ax}" cy="{cy}" r="{r}" fill="#000"/></mask>',
         f'<mask id="ch35mb{i}"><rect width="{w}" height="{h}" fill="#fff"/><circle cx="{bx}" cy="{cyb}" r="{rb}" fill="#000"/></mask>',
         f'<mask id="ch35mu{i}"><rect width="{w}" height="{h}" fill="#fff"/><circle cx="{ax}" cy="{cy}" r="{r}" fill="#000"/><circle cx="{bx}" cy="{cyb}" r="{rb}" fill="#000"/></mask>',
         f'<mask id="ch35mi{i}"><rect width="{w}" height="{h}" fill="#fff"/><g clip-path="url(#ch35a{i})"><circle cx="{bx}" cy="{cyb}" r="{rb}" fill="#000"/></g></mask></defs>']
    s.append(f'<rect x="1" y="1" width="{w-2}" height="{h-2}" fill="#fff" stroke="#888"/>')
    F = FILL
    def ca(extra=''):
        return f'<circle cx="{ax}" cy="{cy}" r="{r}" fill="{F}" {extra}/>'
    def cb(extra=''):
        return f'<circle cx="{bx}" cy="{cyb}" r="{rb}" fill="{F}" {extra}/>'
    if shade == 'union':
        s += [ca(), cb()]
    elif shade == 'A':
        s += [ca()]
    elif shade == 'B':
        s += [cb()]
    elif shade == 'inter':
        s.append(f'<g clip-path="url(#ch35a{i})">{cb()}</g>')
    elif shade == 'AmB':
        s.append(ca(f'mask="url(#ch35mb{i})"'))
    elif shade == 'BmA':
        s.append(cb(f'mask="url(#ch35ma{i})"'))
    elif shade == 'sym':
        s.append(ca(f'mask="url(#ch35mb{i})"')); s.append(cb(f'mask="url(#ch35ma{i})"'))
    elif shade == 'compA':
        s.append(f'<rect x="1" y="1" width="{w-2}" height="{h-2}" fill="{F}" mask="url(#ch35ma{i})"/>')
    elif shade == 'compU':
        s.append(f'<rect x="1" y="1" width="{w-2}" height="{h-2}" fill="{F}" mask="url(#ch35mu{i})"/>')
    elif shade == 'compI':
        s.append(f'<rect x="1" y="1" width="{w-2}" height="{h-2}" fill="{F}" mask="url(#ch35mi{i})"/>')
    s.append(f'<circle cx="{ax}" cy="{cy}" r="{r}" fill="none" stroke="{ROSE}" stroke-width="1.6"/>')
    s.append(f'<circle cx="{bx}" cy="{cyb}" r="{rb}" fill="none" stroke="{BLUE}" stroke-width="1.6"/>')
    s.append(f'<text x="{w-6}" y="12" font-size="10" text-anchor="end" fill="#444">U</text>')
    if subset:
        s.append(f'<text x="{ax-r+2}" y="{cy-r+4}" font-size="11" font-weight="700" fill="{ROSE}">{la}</text>')
        s.append(f'<text x="{bx}" y="{cyb-rb-3}" font-size="10" font-weight="700" text-anchor="middle" fill="{BLUE}">{lb}</text>')
    else:
        s.append(f'<text x="{ax-r+1}" y="{cy-r+5}" font-size="11" font-weight="700" fill="{ROSE}">{la}</text>')
        s.append(f'<text x="{bx+r-1}" y="{cy-r+5}" font-size="11" font-weight="700" text-anchor="end" fill="{BLUE}">{lb}</text>')
    def put(items, x0, y0, dy=11):
        n = len(items)
        for k, t in enumerate(items):
            s.append(f'<text x="{x0}" y="{y0 + (k-(n-1)/2)*dy + 3.5:.1f}" font-size="9.5" text-anchor="middle" fill="#111">{t}</text>')
    if subset:
        put(inA, ax - 18, cy); put(inAB, bx, cyb)
    elif disjoint:
        put(inA, ax, cy); put(inB, bx, cy)
    else:
        put(inA, ax - 13, cy); put(inB, bx + 13, cy); put(inAB, (ax + bx) / 2, cy)
    if out:
        s.append(f'<text x="{w/2}" y="{h-5}" font-size="9" text-anchor="middle" fill="#111">{out}</text>')
    if title:
        s.append(f'<text x="6" y="{h-5}" font-size="9.5" font-weight="700" fill="#333">{title}</text>')
    s.append('</svg>')
    return ''.join(s)


def venn3(labels=('A', 'B', 'C'), regions=None, w=180, h=118, shade_all=False, none_txt=None):
    """regions: dict with keys a(A only) b(B only) c(C only) ab ac bc abc -> text"""
    A, B, C = (72, 46), (108, 46), (90, 78); r = 32
    s = [f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" {FONT}>',
         f'<rect x="1" y="1" width="{w-2}" height="{h-2}" fill="#fff" stroke="#888"/>']
    for (x, y), col in ((A, ROSE), (B, BLUE), (C, '#059669')):
        s.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}" fill-opacity=".10" stroke="{col}" stroke-width="1.6"/>')
    s.append(f'<text x="{A[0]-r-2}" y="{A[1]-r+12}" font-size="11" font-weight="700" text-anchor="end" fill="{ROSE}">{labels[0]}</text>')
    s.append(f'<text x="{B[0]+r+2}" y="{B[1]-r+12}" font-size="11" font-weight="700" fill="{BLUE}">{labels[1]}</text>')
    s.append(f'<text x="{C[0]+r+2}" y="{C[1]+r-4}" font-size="11" font-weight="700" fill="#059669">{labels[2]}</text>')
    s.append(f'<text x="{w-6}" y="12" font-size="10" text-anchor="end" fill="#444">U</text>')
    pos = {'a': (56, 40), 'b': (124, 40), 'c': (90, 99), 'ab': (90, 31), 'ac': (68, 70), 'bc': (112, 70), 'abc': (90, 56)}
    if regions:
        for k, t in regions.items():
            x, y = pos[k]
            s.append(f'<text x="{x}" y="{y+3.5}" font-size="9.5" font-weight="600" text-anchor="middle" fill="#111">{t}</text>')
    if none_txt:
        s.append(f'<text x="8" y="{h-6}" font-size="9" fill="#111">{none_txt}</text>')
    s.append('</svg>')
    return ''.join(s)


def arrow_diag(Ael, Bel, pairs, la='A', lb='B', w=250, h=None, rname=None, dy=17, bw=None):
    n = max(len(Ael), len(Bel))
    h = h or max(70, 30 + n * dy + 10)
    ax, bx = 55, w - 55
    cy = (h + 12) / 2
    ry = n * dy / 2 + 10
    mid = 'ch35ar' + str(next(_id))
    s = [f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" {FONT}>',
         f'<defs><marker id="{mid}" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#e11d48"/></marker></defs>']
    rxa = 26 if bw is None else bw
    s.append(f'<ellipse cx="{ax}" cy="{cy}" rx="26" ry="{ry}" fill="#fff0f3" stroke="{ROSE}" stroke-width="1.4"/>')
    s.append(f'<ellipse cx="{bx}" cy="{cy}" rx="{rxa}" ry="{ry}" fill="#ebf2ff" stroke="{BLUE}" stroke-width="1.4"/>')
    s.append(f'<text x="{ax}" y="10" font-size="10.5" font-weight="700" text-anchor="middle" fill="{ROSE}">{la}</text>')
    s.append(f'<text x="{bx}" y="10" font-size="10.5" font-weight="700" text-anchor="middle" fill="{BLUE}">{lb}</text>')
    if rname:
        s.append(f'<text x="{w/2}" y="10" font-size="10" font-style="italic" text-anchor="middle" fill="#333">{rname}</text>')
    pa, pb = {}, {}
    for k, e in enumerate(Ael):
        y = cy + (k - (len(Ael) - 1) / 2) * dy; pa[e] = y
        s.append(f'<text x="{ax}" y="{y+3.5}" font-size="10" text-anchor="middle" fill="#111">{e}</text>')
    for k, e in enumerate(Bel):
        y = cy + (k - (len(Bel) - 1) / 2) * dy; pb[e] = y
        s.append(f'<text x="{bx}" y="{y+3.5}" font-size="10" text-anchor="middle" fill="#111">{e}</text>')
    for a, b in pairs:
        s.append(f'<line x1="{ax+12}" y1="{pa[a]:.1f}" x2="{bx-rxa+8 if bw else bx-12}" y2="{pb[b]:.1f}" stroke="{ROSE}" stroke-width="1" marker-end="url(#{mid})"/>')
    s.append('</svg>')
    return ''.join(s)
