"""Tiny SVG plotter: real coordinates -> inline SVG strings."""
import math

FONT = 'font-family="Inter,DejaVu Sans,sans-serif"'


def fmt(v):
    if abs(v - round(v)) < 1e-9:
        return str(int(round(v)))
    return ('%.2f' % v).rstrip('0').rstrip('.')


class Plot:
    def __init__(self, W, H, xr, yr, pad=(16, 8, 8, 14), xstep=1, ystep=1,
                 xlab=None, ylab=None, grid=True, ticks=True, xlabels=None, ylabels=None,
                 axis_names=('x', 'y')):
        self.W, self.H = W, H
        self.x0, self.x1 = xr
        self.y0, self.y1 = yr
        self.pl, self.pt, self.pr, self.pb = pad  # left, top, right, bottom
        self.els = []
        self.grid, self.xstep, self.ystep = grid, xstep, ystep
        self.xlabels, self.ylabels = xlabels, ylabels
        self.ticks = ticks
        self.axis_names = axis_names
        self._frame()

    def X(self, x):
        return self.pl + (x - self.x0) / (self.x1 - self.x0) * (self.W - self.pl - self.pr)

    def Y(self, y):
        return self.pt + (self.y1 - y) / (self.y1 - self.y0) * (self.H - self.pt - self.pb)

    def _rng(self, a, b, s):
        k = math.ceil(a / s - 1e-9)
        out = []
        while k * s <= b + 1e-9:
            out.append(k * s)
            k += 1
        return out

    def _frame(self):
        e = self.els
        if self.grid:
            for x in self._rng(self.x0, self.x1, self.xstep):
                e.append(f'<line x1="{self.X(x):.1f}" y1="{self.Y(self.y1):.1f}" x2="{self.X(x):.1f}" y2="{self.Y(self.y0):.1f}" stroke="#eceef4" stroke-width="0.8"/>')
            for y in self._rng(self.y0, self.y1, self.ystep):
                e.append(f'<line x1="{self.X(self.x0):.1f}" y1="{self.Y(y):.1f}" x2="{self.X(self.x1):.1f}" y2="{self.Y(y):.1f}" stroke="#eceef4" stroke-width="0.8"/>')
        # axes
        ax_y = min(max(0, self.y0), self.y1)
        ax_x = min(max(0, self.x0), self.x1)
        e.append(f'<line x1="{self.X(self.x0):.1f}" y1="{self.Y(ax_y):.1f}" x2="{self.X(self.x1)+4:.1f}" y2="{self.Y(ax_y):.1f}" stroke="#555" stroke-width="1"/>')
        e.append(f'<polygon points="{self.X(self.x1)+6:.1f},{self.Y(ax_y):.1f} {self.X(self.x1)+1:.1f},{self.Y(ax_y)-2.5:.1f} {self.X(self.x1)+1:.1f},{self.Y(ax_y)+2.5:.1f}" fill="#555"/>')
        e.append(f'<line x1="{self.X(ax_x):.1f}" y1="{self.Y(self.y0):.1f}" x2="{self.X(ax_x):.1f}" y2="{self.Y(self.y1)-4:.1f}" stroke="#555" stroke-width="1"/>')
        e.append(f'<polygon points="{self.X(ax_x):.1f},{self.Y(self.y1)-6:.1f} {self.X(ax_x)-2.5:.1f},{self.Y(self.y1)-1:.1f} {self.X(ax_x)+2.5:.1f},{self.Y(self.y1)-1:.1f}" fill="#555"/>')
        if self.axis_names:
            e.append(f'<text x="{self.X(self.x1)+2:.1f}" y="{self.Y(ax_y)-4:.1f}" font-size="9" fill="#444" font-style="italic" {FONT}>{self.axis_names[0]}</text>')
            e.append(f'<text x="{self.X(ax_x)+4:.1f}" y="{self.Y(self.y1)-1:.1f}" font-size="9" fill="#444" font-style="italic" {FONT}>{self.axis_names[1]}</text>')
        if self.ticks:
            xl = self.xlabels if self.xlabels is not None else [x for x in self._rng(self.x0, self.x1, self.xstep) if abs(x) > 1e-9]
            for x in xl:
                if x > self.x1 - 1e-9: continue
                e.append(f'<line x1="{self.X(x):.1f}" y1="{self.Y(ax_y)-2:.1f}" x2="{self.X(x):.1f}" y2="{self.Y(ax_y)+2:.1f}" stroke="#555" stroke-width="0.8"/>')
                e.append(f'<text x="{self.X(x):.1f}" y="{self.Y(ax_y)+10:.1f}" font-size="8" fill="#555" text-anchor="middle" {FONT}>{fmt(x).replace("-", "−")}</text>')
            yl = self.ylabels if self.ylabels is not None else [y for y in self._rng(self.y0, self.y1, self.ystep) if abs(y) > 1e-9]
            for y in yl:
                if y > self.y1 - 1e-9: continue
                e.append(f'<line x1="{self.X(ax_x)-2:.1f}" y1="{self.Y(y):.1f}" x2="{self.X(ax_x)+2:.1f}" y2="{self.Y(y):.1f}" stroke="#555" stroke-width="0.8"/>')
                e.append(f'<text x="{self.X(ax_x)-4:.1f}" y="{self.Y(y)+3:.1f}" font-size="8" fill="#555" text-anchor="end" {FONT}>{fmt(y).replace("-", "−")}</text>')
            e.append(f'<text x="{self.X(ax_x)-3:.1f}" y="{self.Y(ax_y)+10:.1f}" font-size="8" fill="#555" text-anchor="end" {FONT}>O</text>')

    def func(self, f, a=None, b=None, color='#d97706', n=400, width=1.8, dash=None, jump=None):
        a = self.x0 if a is None else a
        b = self.x1 if b is None else b
        segs, cur = [], []
        prev = None
        for i in range(n + 1):
            x = a + (b - a) * i / n
            try:
                y = f(x)
            except (ValueError, ZeroDivisionError, OverflowError):
                y = None
            if y is None or isinstance(y, complex) or math.isnan(y):
                if cur: segs.append(cur)
                cur = []; prev = None; continue
            if prev is not None and jump is not None and abs(y - prev) > jump:
                if cur: segs.append(cur)
                cur = []
            prev = y
            cur.append((x, y))
        if cur: segs.append(cur)
        for s in segs:
            self.poly(s, color, width, dash)

    def poly(self, pts, color='#d97706', width=1.8, dash=None, clip=True):
        # clip to y-range by simple splitting
        out, cur = [], []
        ylo = self.y0 - (self.y1 - self.y0) * 0.02
        yhi = self.y1 + (self.y1 - self.y0) * 0.02
        for (x, y) in pts:
            if clip and (y < ylo or y > yhi):
                if cur:
                    # extend to boundary
                    yb = yhi if y > yhi else ylo
                    xp, yp = cur[-1]
                    if y != yp:
                        xb = xp + (x - xp) * (yb - yp) / (y - yp)
                        cur.append((xb, yb))
                    out.append(cur); cur = []
                last_out = (x, y)
                continue
            if not cur and out is not None and 'last_out' in dir() and clip:
                pass
            cur.append((x, y))
        if cur: out.append(cur)
        for s in out:
            if len(s) < 2: continue
            d = ' '.join(f'{self.X(x):.1f},{self.Y(y):.1f}' for x, y in s)
            da = f' stroke-dasharray="{dash}"' if dash else ''
            self.els.append(f'<polyline points="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linejoin="round"{da}/>')

    def seg(self, x1, y1, x2, y2, color='#d97706', width=1.8, dash=None):
        da = f' stroke-dasharray="{dash}"' if dash else ''
        self.els.append(f'<line x1="{self.X(x1):.1f}" y1="{self.Y(y1):.1f}" x2="{self.X(x2):.1f}" y2="{self.Y(y2):.1f}" stroke="{color}" stroke-width="{width}"{da}/>')

    def dot(self, x, y, color='#d97706', filled=True, r=2.6):
        fill = color if filled else '#fff'
        self.els.append(f'<circle cx="{self.X(x):.1f}" cy="{self.Y(y):.1f}" r="{r}" fill="{fill}" stroke="{color}" stroke-width="1.3"/>')

    def text(self, x, y, s, color='#333', anchor='start', size=9, bold=False, dx=0, dy=0, italic=False):
        w = ' font-weight="700"' if bold else ''
        it = ' font-style="italic"' if italic else ''
        self.els.append(f'<text x="{self.X(x)+dx:.1f}" y="{self.Y(y)+dy:.1f}" font-size="{size}" fill="{color}" text-anchor="{anchor}"{w}{it} {FONT}>{s}</text>')

    def raw(self, s):
        self.els.append(s)

    def svg(self):
        return (f'<svg width="{self.W}" height="{self.H}" viewBox="0 0 {self.W} {self.H}" xmlns="http://www.w3.org/2000/svg">'
                + ''.join(self.els) + '</svg>')
