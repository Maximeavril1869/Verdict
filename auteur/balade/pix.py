"""Petit atelier de dessin : volumes ombrés, palettes courtes, contours nets.
Tous les dessins du jeu sont calculés ici, sans image extérieure."""
import numpy as np
from PIL import Image
L = np.array([-.48, -.66, .58]); L = L / np.linalg.norm(L)

def hx(c):
    if not isinstance(c, str): return tuple(c)
    c = c.lstrip('#')
    if len(c) == 3: c = ''.join(q * 2 for q in c)
    return tuple(int(c[i:i+2], 16) for i in (0, 2, 4))
def mix(a, b, t):
    a = hx(a) if isinstance(a, str) else a; b = hx(b) if isinstance(b, str) else b
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))
def rampe(base, ombre='#1b1436', lum='#fff3cf', n=6, k=.62, m=.5):
    """du sombre au clair autour d'une teinte de base"""
    out = []
    for i in range(n):
        t = i / (n - 1)
        out.append(mix(base, ombre, k * (1 - t / .55) ** 1.0) if t < .55 else mix(base, lum, m * (t - .55) / .45))
    return out

MARGE = [0, 0]      # marge ajoutée autour du dessin (x, y)
class Img:
    def __init__(s, w, h):
        s.ox, s.oy = MARGE; w += 2 * s.ox; h += s.oy
        s.w, s.h = w, h
        s.c = np.zeros((h, w, 3), np.uint8); s.a = np.zeros((h, w), bool); s.id = np.zeros((h, w), int); s.n = 0
        s.Y, s.X = np.mgrid[0:h, 0:w].astype(float); s.X += .5 - s.ox; s.Y += .5 - s.oy
    def _pose(s, m, lum, ramp, sep=True, amb=.0):
        if not m.any(): return
        R = np.array([hx(c) if isinstance(c, str) else c for c in ramp]); n = len(R)
        i = np.clip(((lum * .5 + .5 + amb) * n).astype(int), 0, n - 1)
        s.n += 1
        if sep:       # liseré sombre là où la pièce recouvre une autre pièce
            dehors = ~m; v = np.zeros_like(m)
            v[:-1] |= dehors[1:]; v[:, :-1] |= dehors[:, 1:]; v[:, 1:] |= dehors[:, :-1]; v[1:] |= dehors[:-1]
            bord = m & v & s.a
            i = np.where(bord, 0, i)
        s.c[m] = R[i][m]; s.a |= m; s.id[m] = s.n
    def ell(s, cx, cy, rx, ry, ramp, rot=0, amb=0, sep=True, clip=None, bruit=0):
        a = np.deg2rad(rot); dx, dy = s.X - cx, s.Y - cy
        u = (dx * np.cos(a) + dy * np.sin(a)) / rx; v = (-dx * np.sin(a) + dy * np.cos(a)) / ry
        d = u * u + v * v; m = d <= 1
        if clip is not None: m &= clip(s.X, s.Y)
        z = np.sqrt(np.clip(1 - d, 0, 1)); nx = u * np.cos(a) - v * np.sin(a); ny = u * np.sin(a) + v * np.cos(a)
        lum = nx * L[0] + ny * L[1] + z * L[2]
        if bruit: lum = lum + bruit * s.tex()
        s._pose(m, lum, ramp, sep, amb)
    def tex(s):
        r = np.random.RandomState(3).rand(s.h, s.w); return (r - .5) * 2
    def tube(s, pts, ramp, amb=0, sep=True, motif=None):
        """chaîne de capsules ; pts = [(x, y, r), ...]"""
        best = np.full((s.h, s.w), -9.); lum = np.zeros((s.h, s.w)); T = np.zeros((s.h, s.w)); Q = np.zeros((s.h, s.w)); cum = 0
        for (x1, y1, r1), (x2, y2, r2) in zip(pts[:-1], pts[1:]):
            vx, vy = x2 - x1, y2 - y1; l2 = vx * vx + vy * vy + 1e-6; l = l2 ** .5
            t = np.clip(((s.X - x1) * vx + (s.Y - y1) * vy) / l2, 0, 1)
            px, py = s.X - (x1 + t * vx), s.Y - (y1 + t * vy); r = r1 + t * (r2 - r1)
            q = 1 - (px * px + py * py) / (r * r); k = q > best
            nx, ny, z = px / r, py / r, np.sqrt(np.clip(q, 0, 1))
            lum = np.where(k, nx * L[0] + ny * L[1] + z * L[2], lum); T = np.where(k, cum + t * l, T); Q = np.where(k, (px * vy - py * vx) / l / r, Q)
            best = np.maximum(best, q); cum += l
        m = best >= 0
        if motif: lum = lum + motif(T, Q)
        s._pose(m, lum, ramp, sep, amb)
    def cap(s, x1, y1, x2, y2, r1, r2, ramp, **k): s.tube([(x1, y1, r1), (x2, y2, r2)], ramp, **k)
    def masque(s, pts):
        m = np.zeros((s.h, s.w), bool); n = len(pts)
        for i in range(n):
            (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
            if y1 == y2: continue
            c = ((y1 > s.Y) != (y2 > s.Y)) & (s.X < (x2 - x1) * (s.Y - y1) / (y2 - y1) + x1); m ^= c
        return m
    def poly(s, pts, ramp, lum=.1, grad=(0, 0), biseau=.45, sep=True, motif=None):
        m = s.masque(pts); xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        w = max(1, max(xs) - min(xs)); h = max(1, max(ys) - min(ys))
        l = lum + grad[0] * ((s.X - min(xs)) / w - .5) * 2 + grad[1] * ((s.Y - min(ys)) / h - .5) * 2
        if biseau:
            hd = np.zeros_like(m); hd[1:] |= ~m[:-1]; hd[:, 1:] |= ~m[:, :-1]; bd = np.zeros_like(m); bd[:-1] |= ~m[1:]; bd[:, :-1] |= ~m[:, 1:]
            l = np.where(m & hd, l + biseau, np.where(m & bd, l - biseau, l))
        if motif: l = l + motif(s.X, s.Y)
        s._pose(m, l, ramp, sep)
    def rect(s, x, y, w, h, c):
        x, y, w, h = map(int, (x + s.ox, y + s.oy, w, h)); x0, y0 = max(0, x), max(0, y)
        s.c[y0:y + h, x0:x + w] = hx(c) if isinstance(c, str) else c; s.a[y0:y + h, x0:x + w] = True
    def px(s, pts, c):
        for x, y in pts:
            x += s.ox; y += s.oy
            if 0 <= x < s.w and 0 <= y < s.h: s.c[int(y), int(x)] = hx(c) if isinstance(c, str) else c; s.a[int(y), int(x)] = True
    def trait(s, x1, y1, x2, y2, c, e=1):
        n = int(max(abs(x2 - x1), abs(y2 - y1)) * 2) + 1
        for i in range(n + 1):
            x, y = x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n
            s.rect(round(x), round(y), e, e, c) if e > 1 else s.px([(x, y)], c)
    def gomme(s, m): s.a &= ~m
    def contour(s, k=.72, fonce='#120c22', bas=True):
        a = s.a; v = np.zeros_like(a); acc = np.zeros((s.h, s.w, 3)); n = np.zeros((s.h, s.w))
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            b = np.roll(a, (dy, dx), (0, 1)); c = np.roll(s.c, (dy, dx), (0, 1))
            if dy == 1: b[0] = False
            if dy == -1: b[-1] = False
            if dx == 1: b[:, 0] = False
            if dx == -1: b[:, -1] = False
            k2 = b & ~a; acc[k2] += c[k2]; n[k2] += 1; v |= k2
        F = np.array(hx(fonce)); moy = acc / np.maximum(n, 1)[..., None]
        s.c[v] = (moy * (1 - k) + F * k)[v].astype(np.uint8); s.a = a | v
        return s
    def image(s):
        return Image.fromarray(np.dstack([s.c, s.a.astype(np.uint8) * 255]), 'RGBA')
    def colle(s, o, x, y):
        for j in range(o.h):
            for i in range(o.w):
                if o.a[j, i] and 0 <= x + i < s.w and 0 <= y + j < s.h: s.c[y + j, x + i] = o.c[j, i]; s.a[y + j, x + i] = True
def planche(imgs, cols, z=3, fond='#5a7d4a'):
    w = max(i.width for i in imgs); h = max(i.height for i in imgs); r = (len(imgs) + cols - 1) // cols
    P = Image.new('RGB', (cols * (w + 4), r * (h + 4)), fond)
    for k, i in enumerate(imgs): P.paste(i, ((k % cols) * (w + 4) + 2 + (w - i.width) // 2, (k // cols) * (h + 4) + 2 + h - i.height), i)
    return P.resize((P.width * z, P.height * z), 0)
