import math
from svgplot import Plot, FONT
SUP=lambda t:'<tspan dy="-3.5" font-size="6.5">'+t+'</tspan><tspan dy="3.5">\u200b</tspan>'
SUB=lambda t:'<tspan dy="2.5" font-size="6.5">'+t+'</tspan><tspan dy="-2.5">\u200b</tspan>'

AM = '#d97706'; RO = '#e11d48'; BL = '#2563eb'; GR = '#059669'; VI = '#7c3aed'; CY = '#0891b2'
F = {}

def small(xr, yr, W=196, H=128, **kw):
    return Plot(W, H, xr, yr, pad=(14, 10, 10, 12), **kw)

# ---------- domain/range: sqrt(x+4)
p = Plot(250, 140, (-5, 6), (-0.6, 3.6), pad=(16, 10, 12, 14))
p.func(lambda x: math.sqrt(x + 4), -4, 6, AM)
p.dot(-4, 0, AM)
p.dot(0, 2, AM, r=2)
p.text(0, 2, '(0, 2)', '#333', dx=-28, dy=-3, size=8)
p.seg(-4, 0, 6, 0, BL, 3.5); p.seg(-4, 0, -4, 0, BL)
p.seg(0, 0, 0, 3.55, RO, 3.5)
p.text(1.3, 0.35, 'domain: x ≥ −4', BL, size=8, bold=True)
p.text(0.25, 3.2, 'range: y ≥ 0', RO, size=8, bold=True)
p.text(2.6, 2.05, 'y = √(x+4)', AM, size=9, bold=True)
F['sqrt'] = p.svg()

# ---------- type gallery (each small)
def gal(name, xr, yr, draw, label, col=AM, **kw):
    p = small(xr, yr, **kw)
    draw(p)
    F[name] = p.svg()

gal('const', (-3, 3), (-1.5, 3.5), lambda p: (p.func(lambda x: 2, color=AM), p.text(1.1, 2, 'f(x) = 2', AM, dy=-5, bold=True)), '')
gal('ident', (-3, 3), (-3, 3), lambda p: (p.func(lambda x: x, color=BL), p.text(0.5, 2.3, 'f(x) = x', BL, bold=True)), '')

gal('square', (-3, 3), (-1, 6), lambda p: (p.func(lambda x: x * x, color=AM), p.text(1.0, 5.2, 'y = x'+SUP('2'), AM, bold=True), p.dot(0, 0, AM, r=2)), '')
gal('cube', (-2.2, 2.2), (-4, 4), lambda p: (p.func(lambda x: x ** 3, color=VI), p.text(0.35, 3.2, 'y = x'+SUP('3'), VI, bold=True)), '', xstep=1, ystep=2)

def recip(p):
    p.func(lambda x: 1 / x, -4, -0.2, BL); p.func(lambda x: 1 / x, 0.2, 4, BL)
    p.text(1.0, 2.6, 'y = 1/x', BL, bold=True)
gal('recip', (-4, 4), (-4, 4), recip, '', xstep=1, ystep=1, xlabels=[-4, -2, 2, 4], ylabels=[-4, -2, 2, 4])

def expo(p):
    p.func(lambda x: 2 ** x, color=AM); p.func(lambda x: 0.5 ** x, color=BL); p.func(lambda x: 1, color=GR, dash='4 3')
    p.dot(0, 1, '#333', r=2)
    p.text(1.0, 3.6, 'y = 2'+SUP('x'), AM, bold=True, size=8)
    p.text(-3.3, 4.3, 'y = (½)'+SUP('x'), BL, bold=True, size=8)
    p.text(2.0, 1, 'a = 1', GR, dy=-3, size=8)
gal('expo', (-3.5, 3.5), (-0.6, 5), expo, '', W=210)

def logs(p):
    p.func(lambda x: math.log2(x) if x > 0 else None, 0.02, 8, AM)
    p.func(lambda x: math.log(x) if x > 0 else None, 0.02, 8, RO)
    p.func(lambda x: math.log10(x) if x > 0 else None, 0.02, 8, GR)
    p.dot(1, 0, '#333', r=2)
    p.text(4.0, -1.0, 'log'+SUB('2')+' x', AM, size=8, bold=True)
    p.text(4.0, -1.75, 'log'+SUB('e')+' x', RO, size=8, bold=True)
    p.text(4.0, -2.5, 'log'+SUB('10')+' x', GR, size=8, bold=True)
gal('logs', (-0.8, 8.6), (-3, 3.6), logs, '', W=210, xstep=1, ystep=1, xlabels=[2, 4, 6, 8], ylabels=[-2, -1, 1, 2, 3])

def gif(p):
    for n in range(-3, 3):
        p.seg(n, n, n + 1, n, AM, 2)
        p.dot(n, n, AM, True, 2.2)
        p.dot(n + 1, n, AM, False, 2.2)
    p.text(-2.9, 1.9, 'y = [x]', AM, bold=True)
gal('gif', (-3.2, 3.2), (-3.4, 2.8), gif, '', W=210, H=140)

def modf(p):
    p.func(lambda x: abs(x), color=VI)
    p.dot(0, 0, VI, r=2)
    p.text(0.6, 3.3, 'y = |x|', VI, bold=True)
    p.text(-2.9, 1.7, 'y=−x', VI, size=8); p.text(2.0, 1.4, 'y=x', VI, size=8)
gal('modf', (-3.2, 3.2), (-0.8, 3.6), modf, '')

def sgn(p):
    p.seg(-3.2, -1, 0, -1, CY, 2); p.seg(0, 1, 3.2, 1, CY, 2)
    p.dot(0, -1, CY, False, 2.2); p.dot(0, 1, CY, False, 2.2); p.dot(0, 0, CY, True, 2.4)
    p.text(0.7, 1.55, 'sgn x = 1', CY, size=8); p.text(-3.0, -1.55, 'sgn x = −1', CY, size=8, dy=4)
gal('sgn', (-3.2, 3.2), (-2, 2), sgn, '')

def sq(p):
    p.func(lambda x: math.sqrt(x) if x >= 0 else None, 0, 6, GR)
    p.dot(0, 0, GR, r=2); p.text(2.3, 2.15, 'y = √x', GR, bold=True)
gal('sqrtx', (-1, 6), (-0.6, 3), sq, '')

# ---------- operations: x^2, x^2 + x, (x+1)^2
p = Plot(270, 160, (-3.5, 4.3), (-1, 6), pad=(16, 10, 10, 14))
p.func(lambda x: x * x, color='#9ca3af', width=1.4, dash='4 3')
p.func(lambda x: x * x + x, color=AM)
p.func(lambda x: (x + 1) ** 2, color=BL)
p.dot(-0.5, -0.25, AM, r=2); p.dot(-1, 0, BL, r=2); p.dot(0, 0, '#9ca3af', r=2)
p.text(2.4, 4.6, 'f(x) = x'+SUP('2'), '#6b7280', size=8, bold=True)
p.text(2.4, 3.7, '(f+g)(x) = x'+SUP('2')+' + x', AM, size=8, bold=True)
p.text(2.4, 2.8, '(fog)(x) = (x+1)'+SUP('2'), BL, size=8, bold=True)
F['ops'] = p.svg()

# ---------- limit hole: (x^2-1)/(x-1)
p = Plot(230, 150, (-2.5, 3.5), (-1.5, 4.5), pad=(16, 10, 10, 14))
p.func(lambda x: x + 1, color=AM)
p.dot(1, 2, AM, False, 3)
p.seg(1, 0, 1, 2, '#9ca3af', 0.9, '3 2'); p.seg(0, 2, 1, 2, '#9ca3af', 0.9, '3 2')
p.text(1, 2, 'hole (1, 2)', RO, dx=6, dy=10, size=8, bold=True)
p.text(-2.3, 3.6, 'y = (x'+SUP('2')+'−1)/(x−1)', AM, size=8.5, bold=True)
F['hole'] = p.svg()

# ---------- piecewise continuity (book): -x^2+6 on [0,2), x-1 on [2,4]
p = Plot(230, 150, (-0.3, 4.5), (-0.4, 6.6), pad=(16, 10, 10, 14))
p.func(lambda x: -x * x + 6, 0, 2, AM)
p.func(lambda x: x - 1, 2, 4, BL)
p.dot(0, 6, AM); p.dot(2, 2, AM, False, 3); p.dot(2, 1, BL); p.dot(4, 3, BL)
p.seg(2, 0, 2, 2, '#9ca3af', 0.9, '3 2')
p.text(2.15, 2.35, 'LHL = 2', AM, size=8, bold=True)
p.text(2.15, 0.55, 'RHL = 1 = f(2)', BL, size=8, bold=True)
p.text(0.75, 6.3, '−x'+SUP('2')+'+6, 0 ≤ x < 2', AM, size=7.5)
p.text(2.6, 4.8, 'x − 1, 2 ≤ x ≤ 4', BL, size=7.5)
F['piece'] = p.svg()

# ---------- Ex 17 piecewise jump
p = Plot(200, 140, (-1.5, 3), (-1, 7), pad=(16, 10, 10, 14), ystep=1, ylabels=[2, 3, 4, 6])
p.func(lambda x: x + 2, -1.5, 1, AM); p.func(lambda x: 3 * x - 1, 1, 2.6, BL)
p.dot(1, 3, AM, False, 3); p.dot(1, 2, BL)
p.text(-1.3, 2.0, 'x + 2', AM, size=8, bold=True); p.text(2.0, 6.6, '3x − 1', BL, size=8, bold=True)
p.text(1, 3, 'LHL 3', AM, size=8, dx=-30, dy=-8); p.text(1, 2, 'RHL 2', BL, size=8, dx=5, dy=8)
F['jump'] = p.svg()

# ---------- |x|/x
p = Plot(200, 110, (-3, 3), (-1.8, 1.8), pad=(16, 10, 10, 12))
p.seg(-3, -1, 0, -1, VI, 2); p.seg(0, 1, 3, 1, VI, 2)
p.dot(0, -1, VI, False, 2.6); p.dot(0, 1, VI, False, 2.6)
p.text(0.6, 1.3, 'RHL = 1', VI, size=8); p.text(-2.8, -1.4, 'LHL = −1', VI, size=8, dy=6)
p.text(1.6, -0.9, 'y = |x|/x', VI, size=8, bold=True)
F['absx'] = p.svg()

# ---------- vertical line test
p = Plot(160, 120, (-2.5, 2.5), (-1, 4), pad=(10, 10, 10, 10), ticks=False, grid=False)
p.func(lambda x: x * x, color=GR)
p.seg(1.3, -1, 1.3, 4, RO, 1.2, '4 3'); p.dot(1.3, 1.69, RO, r=2.6)
p.text(-2.4, -0.7, 'y = x'+SUP('2')+': 1 cut', GR, size=8, bold=True)
F['vlt1'] = p.svg()
p = Plot(160, 120, (-2.5, 2.5), (-2.2, 2.2), pad=(10, 10, 10, 10), ticks=False, grid=False)
th = [i / 200 * 2 * math.pi for i in range(201)]
p.poly([(1.6 * math.cos(t), 1.6 * math.sin(t)) for t in th], BL, 1.8)
p.seg(0.8, -2.2, 0.8, 2.2, RO, 1.2, '4 3')
yv = 1.6 * math.sqrt(1 - 0.25)
p.dot(0.8, yv, RO, r=2.6); p.dot(0.8, -yv, RO, r=2.6)
p.text(-2.4, 1.9, 'circle: 2 cuts', BL, size=8, bold=True)
F['vlt2'] = p.svg()

# ---------- s = 22t
p = Plot(230, 140, (-0.3, 4.6), (-8, 100), pad=(26, 10, 28, 14), ystep=22, ylabels=[22, 44, 66, 88], xlabels=[1, 2, 3, 4], axis_names=('t (s)', 's (m)'))
p.func(lambda t: 22 * t, 0, 4.4, AM)
p.seg(1, 22, 2, 22, BL, 1.2, '3 2'); p.seg(2, 22, 2, 44, BL, 1.2, '3 2')
p.text(1.5, 22, 'Δt = 1', BL, size=8, anchor='middle', dy=10); p.text(2, 33, 'Δs = 22', BL, size=8, dx=4)
p.text(3.0, 85, 's = 22t', AM, bold=True)
F['s22'] = p.svg()

# ---------- secant -> tangent for y = x^2 at x = 1
p = Plot(250, 170, (-0.3, 3.0), (-0.6, 6.8), pad=(16, 10, 10, 14), ticks=False, grid=False)
f = lambda x: x * x
p.func(f, -0.3, 2.6, AM)
a, h = 1, 1.2
m = (f(a + h) - f(a)) / h
p.func(lambda x: f(a) + m * (x - a), 0.2, 2.75, BL, width=1.3, dash='5 3')
p.func(lambda x: f(a) + 2 * (x - a), 0.4, 2.9, RO, width=1.5)
p.dot(a, f(a), '#111'); p.dot(a + h, f(a + h), '#111')
p.seg(a, f(a), a + h, f(a), '#6b7280', 0.9, '3 2'); p.seg(a + h, f(a), a + h, f(a + h), '#6b7280', 0.9, '3 2')
p.seg(a, 0, a, f(a), '#9ca3af', 0.8, '2 2'); p.seg(a + h, 0, a + h, f(a), '#9ca3af', 0.8, '2 2')
p.text(a, 0, 'x', '#333', anchor='middle', dy=10, italic=True)
p.text(a + h, 0, 'x + h', '#333', anchor='middle', dy=10, italic=True)
p.text(a + h / 2, f(a), 'h', '#333', anchor='middle', dy=10, italic=True)
p.text(a + h, (f(a) + f(a + h)) / 2, 'f(x+h) − f(x)', '#333', size=8, dx=3)
p.text(a, f(a), 'P', '#111', bold=True, dx=-10, dy=-2)
p.text(a + h, f(a + h), 'Q', '#111', bold=True, dx=-11, dy=-1)
p.text(0.05, 6.3, 'secant PQ (slope = average rate)', BL, size=8)
p.text(0.05, 5.6, 'tangent at P (h → 0): slope = f′(x)', RO, size=8)
F['tangent'] = p.svg()

# ---------- mapping diagrams (Ex 3)
def mapping(xs, ys, arrows, title):
    W, H = 170, 120
    e = [f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">']
    e.append(f'<ellipse cx="40" cy="62" rx="24" ry="48" fill="#fff7e6" stroke="{AM}" stroke-width="1.3"/>')
    e.append(f'<ellipse cx="130" cy="62" rx="24" ry="48" fill="#ebf2ff" stroke="{BL}" stroke-width="1.3"/>')
    e.append(f'<text x="40" y="10" font-size="9" font-weight="700" text-anchor="middle" fill="{AM}" {FONT}>X</text>')
    e.append(f'<text x="130" y="10" font-size="9" font-weight="700" text-anchor="middle" fill="{BL}" {FONT}>Y</text>')
    py = lambda i, n: 62 + (i - (n - 1) / 2) * (80 / max(n - 1, 1)) if n > 1 else 62
    for i, s in enumerate(xs):
        e.append(f'<text x="40" y="{py(i,len(xs))+3:.1f}" font-size="9" text-anchor="middle" {FONT}>{s}</text>')
    for i, s in enumerate(ys):
        e.append(f'<text x="130" y="{py(i,len(ys))+3:.1f}" font-size="9" text-anchor="middle" {FONT}>{s}</text>')
    for (i, j) in arrows:
        y1, y2 = py(i, len(xs)), py(j, len(ys))
        e.append(f'<line x1="47" y1="{y1:.1f}" x2="120" y2="{y2:.1f}" stroke="#444" stroke-width="0.9" marker-end="url(#ah)"/>')
    e.insert(1, '<defs><marker id="ah" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#444"/></marker></defs>')
    e.append(f'<text x="85" y="117" font-size="8.5" text-anchor="middle" fill="#555" {FONT}>{title}</text>')
    e.append('</svg>')
    return ''.join(e)
F['map1'] = mapping(['1', '2', '3', '4'], ['a', 'b', 'c'], [(0, 0), (1, 1), (2, 1), (3, 2)], '(i) function')
F['map2'] = mapping(['2', '3', '4'], ['1', '2', '7', '4', '5'], [(0, 0), (1, 1), (1, 3), (2, 4)], '(ii) NOT a function')
# fix duplicate marker ids
F['map2'] = F['map2'].replace('id="ah"', 'id="ah2"').replace('url(#ah)', 'url(#ah2)')

# ---------- case study: f(w)=10|w-5|
p = Plot(225, 130, (-0.5, 10.5), (-4, 55), pad=(22, 10, 34, 14), xstep=1, ystep=10, xlabels=[1, 3, 5, 7, 9], ylabels=[10, 20, 30, 40, 50], axis_names=('w (kg)', 'fee'))
p.func(lambda w: 10 * abs(w - 5), 0, 10, VI)
p.dot(5, 0, VI)
p.text(5, 0, '(5, 0)', VI, size=8, dx=6, dy=-5)
p.text(6.8, 42, 'f(w) = 10|w − 5|', VI, size=8, bold=True, anchor='middle')
F['fee'] = p.svg()

# ---------- polygon -> circle
def polycircle():
    W, H = 150, 130
    cx, cy, r = 75, 65, 52
    e = [f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">']
    e.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{AM}" stroke-width="1.6"/>')
    for n, col in ((6, BL), (12, GR)):
        pts = ' '.join(f'{cx + r*math.cos(2*math.pi*k/n - math.pi/2):.1f},{cy + r*math.sin(2*math.pi*k/n - math.pi/2):.1f}' for k in range(n))
        e.append(f'<polygon points="{pts}" fill="none" stroke="{col}" stroke-width="1"/>')
    # apothem for hexagon
    ap = r * math.cos(math.pi / 6)
    ang = -math.pi / 2 + math.pi / 6
    e.append(f'<line x1="{cx}" y1="{cy}" x2="{cx + ap*math.cos(ang):.1f}" y2="{cy + ap*math.sin(ang):.1f}" stroke="#333" stroke-width="1" stroke-dasharray="3 2"/>')
    e.append(f'<circle cx="{cx}" cy="{cy}" r="1.8" fill="#333"/>')
    e.append(f'<text x="{cx-8}" y="{cy+12}" font-size="8" {FONT}>C</text>')
    e.append(f'<text x="4" y="126" font-size="8" fill="{BL}" {FONT}>6 sides</text><text x="104" y="126" font-size="8" fill="{GR}" {FONT}>12 sides</text>')
    e.append('</svg>')
    return ''.join(e)
F['polyc'] = polycircle()

# ---------- strategy flowchart for limits (simple)
if __name__ == '__main__':
    for k, v in F.items():
        print(k, len(v))
