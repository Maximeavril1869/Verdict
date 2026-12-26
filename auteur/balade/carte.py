"""Peint la carte du temple (vue de dessus) et calcule les cases praticables.
Produit : balade/img/carte.png, balade/img/dessus.png, balade/js/carte_data.js"""
import os, json, sys
import numpy as np, cv2
from pix import *
ICI = os.path.dirname(os.path.abspath(__file__)); BAL = os.path.join(ICI, '../../balade')
T = 24; LC, HC = 46, 42; W, H = LC * T, HC * T
rr = np.random.RandomState(7)
def bruit(h, w, e, s):
    r = np.random.RandomState(s); return cv2.resize(r.rand(int(h / e) + 3, int(w / e) + 3).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC) - .5
def peint(m, pal, v):
    P = np.array([hx(c) for c in pal], np.uint8); i = np.clip((v * len(P)).astype(int), 0, len(P) - 1); F[m] = P[i][m]
def dist(m): return cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5)
def R(c, o='#2a1838', l='#fff0c4', n=6, k=.6, m=.5): return rampe(c, o, l, n, k, m)
F = np.zeros((H, W, 3), np.uint8); D = np.zeros((H, W, 4), np.uint8)
bloque = np.zeros((HC, LC), int)
Yg, Xg = np.mgrid[0:H, 0:W]
def forme(cases, k=4, a=.3, s=0):
    m = np.zeros((HC, LC), np.uint8)
    for x, y, w, h in cases: m[y:y + h, x:x + w] = 1
    G = np.kron(m, np.ones((T, T), np.uint8)).astype(np.float32); return cv2.GaussianBlur(G, (0, 0), k, borderType=cv2.BORDER_REPLICATE) + a * bruit(H, W, 7, s) > .5
def mur(x, y, w, h): bloque[y:y + h, x:x + w] = 1
# ---- sol ----
peint(np.ones((H, W), bool), ['#a87a52', '#b8875a', '#c69764', '#d3a670', '#deb57e', '#e8c48e'], .5 + bruit(H, W, 60, 1) * .8 + bruit(H, W, 9, 2) * .22 + (rr.rand(H, W) - .5) * .07)
for _ in range(900):
    x, y = rr.randint(2, W - 4), rr.randint(2, H - 3); F[y, x:x + 2] = hx('#9a6e4c'); F[y - 1, x:x + 2] = hx('#ecd0a0')
def dalles(x0, y0, x1, y1, base='#cdbba4', bord='#93705a'):
    X0, Y0, X1, Y1 = x0 * T, y0 * T, x1 * T, y1 * T
    for j, y in enumerate(range(Y0, Y1, 12)):
        for x in range(X0 - 24 + (12 if j % 2 else 0), X1, 24):
            a, b = max(X0, x), min(X1, x + 24)
            if b - a < 3: continue
            k = rr.randint(-9, 10); q = F[y:min(Y1, y + 12), a:b]; q[:] = np.clip(np.array(hx(base)) + k, 0, 255); q[0] = hx(mix(base, '#fff0d0', .4)); q[-1] = q[:, -1] = hx(mix(base, '#4a3050', .42))
            if rr.rand() < .22 and b - a > 14: u = a + rr.randint(3, b - a - 6); F[y + 3:y + 7, u] = F[y + 6, u:u + 3] = hx(mix(base, '#4a3050', .35))
    F[Y0:Y1, X0:X0 + 2] = F[Y0:Y1, X1 - 2:X1] = hx(bord)
# cour en terre battue claire puis allées
m = forme([(2, 7, 42, 21)], 8, .3, 5); peint(m, ['#c29a6c', '#cda676', '#d8b482', '#e2c290'], .5 + bruit(H, W, 40, 3) * .9 + bruit(H, W, 7, 4) * .2)
dalles(3, 7, 43, 9); dalles(21, 9, 25, 42); dalles(9, 11, 21, 12); dalles(25, 12, 36, 13); dalles(18, 20, 21, 21)
dalles(19, 14, 27, 20, '#d8c8ae')
# jardin
m = forme([(2, 15, 16, 12)], 5, .35, 6); peint(m, ['#4c7a48', '#5a8a50', '#699a56', '#78a85c', '#8ab866'], .45 + bruit(H, W, 34, 7) * .9 + bruit(H, W, 8, 8) * .35)
e = m & ~cv2.erode(m.astype(np.uint8), np.ones((3, 3))).astype(bool); F[e] = hx('#3a5a48')
for _ in range(420):
    y, x = rr.randint(15 * T, 27 * T), rr.randint(2 * T, 18 * T)
    if m[y, x] and m[y - 3, x]: F[y, x] = F[y - 1, x - 1] = F[y - 1, x + 1] = hx('#3f6e46'); F[y - 2, x - 1] = hx('#a4cc74')
# bassin
B = ((Xg - 6.8 * T) / (3.9 * T)) ** 2 + ((Yg - 20.7 * T) / (3.2 * T)) ** 2; m = B < 1.16; F[m] = hx('#e0d0b0'); F[m & (B > 1.1)] = hx('#8a7060'); m = B < 1; d = dist(m)
peint(m, ['#1f5a78', '#28708c', '#3488a0', '#48a0b0', '#68b8c0'], .30 + bruit(H, W, 20, 9) * .7 + np.clip(1 - d / 14, 0, 1) * .4); F[m & (np.roll(m, 5, 0) == 0)] = hx('#6a5a58'); F[m & (np.roll(m, 7, 0) == 0) & (np.roll(m, 5, 0))] = hx('#174058')
for _ in range(26):
    a, r_ = rr.rand() * 6.28, rr.rand() ** .5 * .82; x, y = int(6.8 * T + np.cos(a) * r_ * 3.9 * T), int(20.7 * T + np.sin(a) * r_ * 3.2 * T); F[y, x:x + 7] = hx('#a8dce0')
for y in range(HC):
    for x in range(LC):
        if ((x + .5 - 6.8) / 4.1) ** 2 + ((y + .5 - 20.7) / 3.4) ** 2 < 1: bloque[y, x] = 1
# ---- objets : (base y, image, x gauche, y haut, ligne à partir de laquelle il passe derrière) ----
OBJ = []
def ajoute(I, cx, bas, om=0, ordre=None, fond=0): OBJ.append((bas if ordre is None else ordre, I, int(cx - I.w // 2), int(bas - I.h), om, fond, bas))
def ombre(cx, cy, rx, ry, k=(.62, .6, .76)):
    y0, y1, x0, x1 = max(0, int(cy - ry)), min(H, int(cy + ry) + 1), max(0, int(cx - rx)), min(W, int(cx + rx) + 1); Y, X = np.mgrid[y0:y1, x0:x1]; m = ((X + .5 - cx) / rx) ** 2 + ((Y + .5 - cy) / ry) ** 2 <= 1; q = F[y0:y1, x0:x1]; q[m] = (q[m] * np.array(k)).astype(np.uint8)
COUL3 = ['#2f8f94', '#b5443a', '#e0b24a']
GLY = [["..#..", ".###.", "#.#.#", "..#..", ".#.#."], ["##...", "#.#..", "####.", "...##", "....#"], [".###.", "#...#", ".###.", "..#..", ".###."], ["#####", "#...#", "#.#.#", "#...#", "#####"], ["..#..", ".#.#.", "#...#", ".#.#.", "..#.."], ["#.#.#", ".###.", "..#..", "..#..", ".###."]]
def glyphes(I, x0, x1, y, s=0, c='#7a4a3c'):
    for g, x in enumerate(range(x0, x1 - 5, 8)):
        for j, l in enumerate(GLY[(g * 5 + s) % 6]):
            for i, q in enumerate(l):
                if q == '#': I.px([(x + i, y + j)], c)
def corniche(I, x0, x1, y, h=9):
    I.poly([(x0 - 4, y), (x1 + 4, y), (x1, y + h), (x0, y + h)], R('#e6c898'), .3)
    for k, x in enumerate(range(x0, x1 - 2, 5)): I.rect(x, y + 2, 3, h - 5, COUL3[k % 3])
def briques(I, x0, x1, y0, y1, base, pas=8, dens=17):
    c = mix(base, '#5a3448', .28)
    for j, y in enumerate(range(y0, y1, pas)):
        I.trait(x0 + 1, y, x1 - 2, y, c)
        for x in range(x0 + 4 + (j % 2) * (dens // 2), x1 - 3, dens): I.trait(x, y, x, min(y1 - 1, y + pas - 1), c)
def batiment(w, prof, haut, mur_='#d9b485', toit='#e6cc9c', porte=None, larg=20, fen=(), col=False, peint_=None, enseigne=None, s=0, large=False):
    """toit plat vu du dessus (prof) + façade (haut)"""
    L = w * T; I = Img(L + 12, prof + haut + 6); o = 6; r = np.random.RandomState(s)
    I.poly([(o, 6), (o + L, 6), (o + L, prof), (o, prof)], R(toit), .18, (.12, .1), motif=lambda X, Y: (r.rand(I.h, I.w) - .5) * .12)
    I.poly([(o, 6), (o + L, 6), (o + L, 11), (o, 11)], R(mur_), .3); I.rect(o, 6, 4, prof - 6, mix(mur_, '#fff0c4', .3)); I.rect(o + L - 4, 6, 4, prof - 6, mix(mur_, '#2a1838', .22)); I.trait(o + 4, 12, o + L - 5, 12, mix(toit, '#4a3050', .5)); I.trait(o + 4, 11, o + 4, prof - 1, mix(toit, '#4a3050', .4))
    y0 = prof; I.poly([(o, y0), (o + L, y0), (o + L, y0 + haut), (o, y0 + haut)], R(mur_), .06, (-.14, -.1))
    briques(I, o, o + L, y0 + 14, y0 + haut - 8, mur_); I.rect(o, y0 + haut - 8, L, 8, peint_ or mix(mur_, '#4a2a3c', .4)); I.rect(o, y0 + haut - 8, L, 1, mix(mur_, '#fff0c4', .35))
    corniche(I, o, o + L, y0 - 2, 10)
    for x in fen: I.rect(o + x, y0 + 18, 10, 9, '#2a1830'); [I.rect(o + x + k, y0 + 18, 1, 9, '#a8805c') for k in (2, 5, 8)]; I.rect(o + x - 1, y0 + 17, 12, 1, '#7a5040')
    if porte is not None:
        x = o + porte - larg // 2; I.rect(x - 5, y0 + 13, larg + 10, haut - 13, '#ecd6ac'); I.rect(x - 7, y0 + 10, larg + 14, 5, '#c0503c'); I.rect(x - 7, y0 + 10, larg + 14, 1, '#e8947a'); I.rect(x, y0 + 17, larg, haut - 17, '#1c1024'); I.poly([(x, y0 + 17), (x + larg // 2 - 2, y0 + 19), (x + larg // 2 - 2, y0 + haut), (x, y0 + haut)], R('#8a5438'), -.05)
        for y in range(y0 + 23, y0 + haut - 3, 9): I.rect(x + 1, y, larg // 2 - 3, 1, '#d9a94e')
        if enseigne: glyphes(I, x - 2, x + larg + 8, y0 + 3, enseigne, '#7a2f30')
    if col:
        for x in col:
            C = R(['#d8b48a', '#cfa67c'][0]); I.cap(o + x, y0 + 20, o + x, y0 + haut - 5, 5, 5.4, C); I.ell(o + x, y0 + 15, 8, 6, R('#3a9490')); I.rect(o + x - 6, y0 + 8, 12, 4, '#ecd6ac'); I.rect(o + x - 5, y0 + 23, 10, 2, '#b5443a'); I.rect(o + x - 5, y0 + 26, 10, 1, '#e0b24a'); I.rect(o + x - 7, y0 + haut - 5, 14, 5, '#b89878')
    return I
def pose_bat(I, x, y, w, rangs, prof, haut):
    """x, y : case haut gauche ; le bas de la façade tombe en bas de la case y+rangs-1"""
    ajoute(I.contour(.72), (x + w / 2) * T, (y + rangs) * T + 1, 0, fond=T); mur(x, y + 1, w, rangs - 1); bas = (y + rangs) * T; q = F[bas:bas + 7, x * T:(x + w) * T + 6]; q[:] = (q * np.array([.6, .58, .75])).astype(np.uint8); q = F[bas - 60:bas, (x + w) * T:(x + w) * T + 9]; q[:] = (q * np.array([.72, .7, .84])).astype(np.uint8)
PORTES = {}
def bat(nom, x, y, w, rangs, prof=62, haut=52, porte=None, **k):
    I = batiment(w, prof, haut, porte=porte * T if porte is not None else None, **k)
    if nom == 'greniers':
        for i in range(3): I.ell(26 + i * 44, 34, 19, 24, R('#e6cc9c')); I.ell(26 + i * 44, 15, 5, 3, R('#8a5438')); 
    if nom in ('scribes', 'cuisines', 'chanteuses'): I.rect(22, 22, 20, 13, '#b5643c'); [I.rect(22, 22 + k, 20, 1, '#d89a5c') for k in (2, 6, 10)]; I.trait(w * T - 26, 16, w * T - 20, 52, '#7a5038', 2); I.trait(w * T - 18, 16, w * T - 12, 52, '#7a5038', 2); [I.trait(w * T - 25 + k // 5, 18 + k, w * T - 16 + k // 5, 18 + k, '#a87850') for k in range(0, 34, 6)]
    if nom == 'cuisines': I.ell(60, 24, 13, 9, R('#c08058')); I.ell(60, 21, 5, 3, ['#2a1830', '#4a2838'])
    if nom == 'vie': I.rect(40, 20, 60, 26, '#d0b080'); I.rect(43, 23, 54, 20, '#4a7a52'); [I.px([(43 + (k * 7) % 53, 23 + (k * 5) % 19)], '#9ac46c') for k in range(60)]
    pose_bat(I, x, y, w, rangs, prof, haut)
    if porte is not None: PORTES[nom] = [int(x + porte), y + rangs]
bat('archives', 2, 1, 8, 5, 64, 57, porte=4, fen=(20, 160), enseigne=1, s=1, peint_='#3f6a86')
bat('culte', 11, 1, 10, 5, 58, 63, porte=5, larg=26, col=(18, 54, 88, 152, 186, 222), enseigne=2, s=2, mur_='#e2c496')
bat('vie', 22, 1, 7, 5, 66, 55, porte=3, fen=(16, 116, 136), enseigne=3, s=3, peint_='#4a7a52')
bat('greniers', 30, 1, 6, 5, 68, 53, porte=5, fen=(20,), s=4, mur_='#cfa474')
bat('reserve', 37, 1, 7, 5, 64, 57, porte=2, fen=(90, 120), enseigne=4, s=5, mur_='#cc9c6c', peint_='#a8503c')
bat('scribes', 2, 9, 7, 5, 64, 54, porte=5, fen=(20, 46, 72), enseigne=5, s=6)
bat('cuisines', 37, 9, 7, 5, 64, 54, porte=2, fen=(90, 120), s=7, mur_='#cc9c6c')
bat('purification', 12, 15, 5, 4, 50, 46, porte=2, enseigne=1, s=8, mur_='#c4c8c0', toit='#d8dcd0', peint_='#2f7a8a')
bat('chanteuses', 12, 21, 5, 4, 50, 46, porte=2, enseigne=3, s=9, mur_='#ddb48c', peint_='#a8503c')
# ---- enceinte ----
def enceinte(x, y, w, h, face):
    q = F[y * T:(y + h) * T, x * T:(x + w) * T]; k = bruit(q.shape[0], q.shape[1], 9, x + y); P = np.array([hx(c) for c in ('#a87a56', '#b88a62', '#c89a6e', '#d4a87a')], np.uint8); q[:] = P[np.clip(((.5 + k * .8) * 4).astype(int), 0, 3)]; q[0:2] = hx('#e8c898'); q[:, :2] = hx('#e0bc8c'); q[:, -2:] = hx('#7a5448')
    for j in range(0, q.shape[0], 8):
        for i in range((j // 8 % 2) * 9, q.shape[1], 18): q[j, i:i + 9] = hx('#96694c')
    if face: q[-face:] = (q[-face:] * np.array([.74, .7, .8])).astype(np.uint8); q[-face] = hx('#e8c898'); q[-1] = hx('#3a2438'); z = F[(y + h) * T:(y + h) * T + 6, x * T:(x + w) * T]; z[:] = (z * .65).astype(np.uint8)
    mur(x, y, w, h)
enceinte(0, 0, 46, 1, 8); enceinte(0, 1, 1, 27, 0); enceinte(45, 1, 1, 27, 0); enceinte(0, 27, 13, 4, 46); enceinte(33, 27, 13, 4, 46); mur(0, 31, 1, 11); mur(45, 31, 1, 11)
# ---- pylône ----
def pylone():
    I = Img(20 * T, 5 * T + 24); pierre = R('#d2a878'); hh = 5 * T + 22
    def tour(x0, x1, sg):
        I.poly([(x0 + 9, 10), (x1 - 9, 10), (x1, hh), (x0, hh)], pierre, .12, (-.18, -.12)); c = mix('#a87c58', '#d2a878', .35)
        for j, y in enumerate(range(20, hh, 9)):
            t = (y - 10) / (hh - 10); a = x0 + 9 - 9 * t; b = x1 - 9 + 9 * t; I.trait(a + 1, y, b - 2, y, c)
            for x in range(int(a) + 6 + (j % 2) * 9, int(b) - 3, 18): I.trait(x, y, x, min(hh - 1, y + 8), c)
        corniche(I, x0 + 9, x1 - 9, 2, 10); glyphes(I, x0 + 16, x1 - 14, 18, sg)
        for cx, s in (((x0 + x1) // 2 - 44, 1), ((x0 + x1) // 2 + 40, -1)):
            P = R('#a8623e'); y = 6; I.ell(cx, 46 + y, 5, 5, P, sep=False); I.poly([(cx - 5, 43 + y), (cx + 5, 43 + y), (cx + 3, 32 + y), (cx - 3, 32 + y)], R('#e0b24a'), .2); I.poly([(cx - 9, 53 + y), (cx + 9, 53 + y), (cx + 5, 70 + y), (cx - 5, 70 + y)], P, .05); I.poly([(cx - 6, 69 + y), (cx + 6, 69 + y), (cx + 9, 86 + y), (cx - 8, 86 + y)], R('#efe2c4'), .2); I.cap(cx - 4, 86 + y, cx - 7, 107 + y, 2.4, 2, P); I.cap(cx + 4, 86 + y, cx + 7, 107 + y, 2.4, 2, P); I.cap(cx + s * 8, 55 + y, cx + s * 20, 62 + y, 2.2, 1.8, P); I.cap(cx - s * 8, 55 + y, cx - s * 11, 72 + y, 2.2, 1.8, P); I.rect(cx + s * 21, 36 + y, 2, 74, '#2f8f94'); I.rect(cx + s * 21 - 2, 36 + y, 6, 3, '#e0b24a'); I.rect(cx - 9, 53 + y, 18, 2, '#2f8f94')
    tour(4, 9 * T - 14, 0); tour(11 * T + 14, 20 * T - 4, 2)
    c = 10 * T; g = T + 6
    I.poly([(9 * T - 18, 34), (11 * T + 18, 34), (11 * T + 18, 62), (9 * T - 18, 62)], R('#e6c898'), .1); corniche(I, 9 * T - 18, 11 * T + 18, 26, 10)
    I.ell(c, 48, 5, 4, R('#e0b24a')); I.poly([(c - 5, 48), (c - 24, 43), (c - 24, 50)], R('#2f8f94'), .2); I.poly([(c + 5, 48), (c + 24, 43), (c + 24, 50)], R('#2f8f94'), .2)
    I.rect(9 * T - 18, 62, 16, hh - 62, '#d8b888'); I.rect(11 * T + 2, 62, 16, hh - 62, '#c4a078'); I.rect(9 * T - 2, 62, 1, hh - 62, '#8a5a48'); I.rect(11 * T + 1, 62, 1, hh - 62, '#8a5a48')
    return I
P = pylone(); P.contour(.72); P.a[63:, 9 * T:11 * T] = False
ajoute(P, 23 * T, 31 * T + 1, 0, fond=T); mur(13, 27, 9, 4); mur(24, 27, 9, 4)
z = F[27 * T:31 * T, 22 * T:24 * T]; z[:] = (z * np.array([.55, .5, .66])).astype(np.uint8); z = F[31 * T:31 * T + 9, 13 * T:33 * T]; z[:] = (z * np.array([.6, .57, .75])).astype(np.uint8)
# ---- mobilier ----
def palmier(s):
    M = Img(66, 84); M.tube([(33, 82, 4), (32, 60, 3.2), (35, 30, 2.6)], R('#8a5c3c'), motif=lambda t, q: .35 * np.sign(np.sin(t * 1.5))); r = np.random.RandomState(s); V = R('#5c8f4c', '#14283c', '#eaf09a')
    for a in (200, 340, 170, 10, 225, 315, 250, 290, 150, 30):
        b = np.deg2rad(a + r.randint(-9, 10)); x, y = 35 + np.cos(b) * 17, 27 + np.sin(b) * 13; M.tube([(35, 27, 2.6), (x, y, 3.2), (35 + np.cos(b) * 29, y + 11, .9)], V, motif=lambda t, q: .3 * np.sign(np.sin(t * 1.9 + q * 3)))
    for dx in (-3, 2, 5): M.ell(35 + dx, 33, 2, 2.4, R('#b5642c'))
    return M.contour(.75)
def sycomore(s):
    M = Img(72, 76); M.tube([(36, 74, 5), (35, 52, 4), (37, 40, 3)], R('#7a5238')); r = np.random.RandomState(s); V = R('#4a8050', '#14283c', '#e0ee94')
    for x, y, q in ((20, 34, 15), (52, 34, 15), (36, 42, 16), (28, 20, 15), (46, 20, 15), (36, 28, 15)): M.ell(x, y, q, q * .82, V, bruit=.22)
    for _ in range(16): x, y = r.randint(12, 60), r.randint(12, 50); M.ell(x, y, 1.6, 1.6, R('#d0683c'), sep=False)
    return M.contour(.75)
def sphinx(fl):
    M = Img(58, 48); C = R('#d8b080'); M.ell(20, 35, 17, 10, C); M.cap(30, 41, 50, 41, 4.4, 4.2, C); M.ell(38, 30, 10, 12, C); M.poly([(28, 12), (48, 12), (53, 32), (24, 32)], R('#d9a94e'), .1, motif=lambda X, Y: np.where((Y // 3) % 2 > 0, -.5, 0)); M.ell(39, 18, 7, 8, C); M.rect(35, 17, 3, 2, '#3a2030'); M.rect(41, 17, 3, 2, '#3a2030'); M.trait(37, 23, 41, 23, '#8a5a48'); M.rect(38, 26, 3, 6, '#8a6a4a'); M.rect(1, 44, 56, 4, '#c09468'); M.rect(1, 44, 56, 1, '#e8c898'); M.contour(.7)
    if fl: M.c = M.c[:, ::-1].copy(); M.a = M.a[:, ::-1].copy()
    return M
def brasero():
    M = Img(18, 34); M.trait(5, 20, 3, 32, '#5a3a34', 2); M.trait(12, 20, 14, 32, '#5a3a34', 2); M.ell(9, 18, 7, 4, R('#a86a3c')); M.ell(9, 16, 4.5, 2, ['#c8401c', '#f89430']); return M.contour(.6)
def jarre(c='#b5683c', h=22):
    M = Img(16, h + 4); C = R(c); M.ell(8, h * .62, 6.6, h * .4, C); M.rect(5, 2, 6, 4, mix(c, '#fff0c4', .3)); M.rect(4, 1, 8, 2, mix(c, '#fff0c4', .5)); M.trait(3, int(h * .55), 12, int(h * .55), '#2f8f94'); return M.contour(.7)
def colosse():
    M = Img(60, 104); C = R('#b8b0b0', '#2a1c40', '#fff4e0'); M.poly([(4, 84), (56, 84), (58, 102), (2, 102)], R('#c8a880'), .1); M.rect(4, 84, 52, 2, '#ecd6ac'); glyphes(M, 10, 54, 90, 2)
    M.poly([(14, 60), (46, 60), (48, 84), (12, 84)], C, .02); M.cap(22, 62, 21, 80, 5, 4.5, C); M.cap(38, 62, 39, 80, 5, 4.5, C); M.tube([(30, 36, 12), (30, 58, 10)], C); M.cap(19, 36, 22, 54, 4, 3.4, C); M.cap(41, 36, 38, 54, 4, 3.4, C); M.ell(24, 56, 4, 3.4, C); M.ell(36, 56, 4, 3.4, C); M.rect(29, 28, 3, 52, '#e0b24a'); M.rect(27, 28, 7, 3, '#e0b24a')
    M.ell(30, 20, 9, 10, C); M.ell(30, 14, 9.6, 8, R('#3f7a9a'), clip=lambda X, Y: Y < 15); M.rect(26, 19, 3, 2, '#3a2a44'); M.rect(32, 19, 3, 2, '#3a2a44'); M.rect(29, 28, 3, 7, '#5a5068'); return M.contour(.72)
def puits():
    M = Img(44, 34); M.ell(22, 22, 19, 11, R('#c8a880')); M.ell(22, 19, 13, 6.5, ['#0e1c30', '#1c3a50', '#2a5a70']); M.trait(5, 20, 5, 2, '#6a4430', 2); M.trait(38, 20, 38, 2, '#6a4430', 2); M.rect(4, 2, 37, 3, '#8a5c3c'); M.trait(22, 5, 22, 17, '#d8c090'); return M.contour(.7)
def etal(c):
    M = Img(52, 44); M.rect(4, 12, 2, 30, '#6a4430'); M.rect(46, 12, 2, 30, '#6a4430'); M.poly([(4, 26), (48, 26), (48, 40), (4, 40)], R('#a8764a'), .1); M.poly([(1, 4), (51, 4), (48, 18), (4, 18)], R(c), .15, motif=lambda X, Y: np.where((X // 6) % 2 > 0, .5, 0))
    for k, q in enumerate(['#d89a3c', '#8a5a9a', '#c0503c', '#e0c890', '#6a9a50']): M.ell(10 + k * 8, 25, 3.6, 3, R(q))
    return M.contour(.7)
def massif(s, w=22):
    M = Img(w, 16); r = np.random.RandomState(s); 
    for i in range(5): M.ell(3 + i * (w - 6) / 4, 10 - (i % 2) * 2, 4.4, 4.6, R('#4f8a50', '#14283c'))
    for _ in range(9): x, y = r.randint(2, w - 2), r.randint(3, 13); M.px([(x, y), (x + 1, y)], ['#f0607a', '#8a9af0', '#ffe08a', '#f4f0ff'][s % 4])
    return M.contour(.7)
def roseaux(s):
    M = Img(26, 38); r = np.random.RandomState(s)
    for i in range(8): x = 3 + i * 3; h = r.randint(4, 14); M.trait(x + r.randint(-2, 3), h, x, 36, '#4a8050'); M.ell(x + r.randint(-1, 2), h, 2.6, 2, R('#a8c060'))
    return M.contour(.6)
def sacs():
    M = Img(36, 28); [M.ell(x, y, 8, 8, R('#c8a878')) for x, y in ((10, 19), (25, 19), (18, 10))]; [M.trait(x - 2, y, x + 2, y, '#8a6440') for x, y in ((10, 12), (25, 12), (18, 3))]; return M.contour(.7)
def banniere(c):
    M = Img(26, 150); M.rect(4, 2, 3, 148, '#7a4a34'); M.rect(4, 2, 1, 148, '#b87a4c'); M.tube([(7, 8, 3), (14, 10, 3.6), (21, 20, 2.6), (20, 32, 1.4)], R(c)); return M.contour(.7)
def lotus():
    M = Img(16, 10); M.ell(7, 6, 6.6, 3, R('#4f9a5c')); M.ell(8, 4, 2.6, 2.6, R('#9a90f0', m=.8)); return M.contour(.5, bas=False)
def met(I, x, y, om=9, bl=True, w=1):
    ajoute(I, (x + .5) * T, (y + 1) * T - 2, om)
    if bl: mur(x - (w - 1) // 2, y, w, 1)
for k, (x, y) in enumerate(((3, 16), (10, 26), (16, 26), (2, 26), (11, 9 + 5), (31, 24), (41, 24), (35, 17), (4, 34), (10, 38), (36, 38), (41, 34), (2, 40), (43, 40))): met(palmier(k), x, y, 14)
for k, (x, y) in enumerate(((3, 25), (33, 20), (43, 18), (30, 10))): met(sycomore(k), x, y, 20)
met(colosse(), 23, 16, 28, w=3); mur(22, 15, 3, 1)
for x, y in ((20, 14), (26, 14), (20, 18), (26, 18), (21, 33), (24, 33)): met(brasero(), x, y, 8)
for y in (35, 38): met(sphinx(False), 19, y, 28, w=2); mur(19, y, 2, 1); met(sphinx(True), 26, y, 28, w=2)
for x, c in ((14, '#b5443a'), (20, '#2f8f94'), (25, '#2f8f94'), (31, '#b5443a')): met(banniere(c), x, 31, 5)
met(puits(), 33, 16, 20, w=2); mur(32, 16, 2, 1)
for x, y, c in ((38, 7 + 0, 0),): pass
for x, y in ((41, 6), (42, 6), (43, 7), (35, 14), (36, 14), (10, 10), (32, 23), (3, 14)): met(jarre(), x, y, 7)
met(sacs(), 31, 6, 14); met(sacs(), 33, 6, 14); met(etal('#b5443a'), 38, 19, 22, w=2); mur(37, 19, 2, 1); met(etal('#2f8f94'), 41, 20, 22, w=2); mur(40, 20, 2, 1); met(jarre('#c89a6a', 18), 36, 20, 6)
for k, (x, y) in enumerate(((3, 18), (10, 17), (10, 24), (4, 24), (17, 16), (17, 23), (11, 20), (8, 16))): met(massif(k), x, y, 0, False)
for k, (x, y) in enumerate(((3, 21), (10, 22), (5, 18))): met(roseaux(k), x, y, 0, False)
for x, y in ((5, 20), (7, 22), (8, 20), (6, 21)): ajoute(lotus(), x * T + 8, y * T + 12, 0, -1)
# poste de garde
def poste():
    M = Img(86, 62); M.rect(5, 16, 3, 44, '#6a4430'); M.rect(78, 16, 3, 44, '#6a4430'); M.poly([(0, 4), (86, 4), (82, 24), (4, 24)], R('#cdb27a'), .15, motif=lambda X, Y: .3 * np.sign(np.sin(X * 1.3))); M.rect(12, 46, 34, 12, '#b88a5a'); M.rect(12, 46, 34, 2, '#e0bc88'); M.ell(62, 50, 7, 8, R('#b5683c')); M.rect(22, 36, 14, 11, '#ecd6ac'); [M.trait(24, 38 + k * 3, 33, 38 + k * 3, '#6a4a48') for k in range(3)]; return M.contour(.7)
met(poste(), 29, 23, 36, w=4); mur(28, 22, 4, 2)
# ---- assemblage ----
for o in sorted(OBJ, key=lambda o: o[0]):
    if o[4]: ombre(o[2] + o[1].w // 2 + 3, o[6] - 3, o[4], max(4, o[4] * .33))
for ordre, I, x, y, om, fond, bas in sorted(OBJ, key=lambda o: o[0]):
    lim = bas - (T if not fond else 3.6 * T) # au-dessus : passe devant les personnages
    for j in range(I.h):
        Y = y + j
        if not 0 <= Y < H: continue
        a0, a1 = max(0, -x), min(I.w, W - x); a = I.a[j, a0:a1]; c = I.c[j, a0:a1]
        F[Y, x + a0:x + a1][a] = c[a]; q = D[Y, x + a0:x + a1]
        if ordre >= 0 and Y < lim: q[a, :3] = c[a]; q[a, 3] = 255
        else: q[a] = 0
# ---- aube : lumière venue de l'est ----
t = (Xg / W * .75 + (1 - Yg / H) * .25)[..., None]; K = np.array([.80, .77, .98]) * (1 - t) + np.array([1.06, .95, .85]) * t
for A in (F, D): A[..., :3] = np.clip(A[..., :3] * K, 0, 255).astype(np.uint8)
feux = [[(x + .5) * T, (y + 1) * T - 20] for x, y in ((20, 14), (26, 14), (20, 18), (26, 18), (21, 33), (24, 33))]
Image.fromarray(F).quantize(255, dither=0).save(os.path.join(BAL, 'img/carte.png'), optimize=True)
Image.fromarray(D, 'RGBA').quantize(255, dither=0).save(os.path.join(BAL, 'img/dessus.png'), optimize=True)
bloque[41, :] = 1; PORTES['porte'] = [29, 24]; PORTES['bassin'] = [8, 24]; PORTES['marche'] = [38, 21]
json_ = json.dumps(dict(l=LC, h=HC, murs=[''.join('#' if v else '.' for v in l) for l in bloque], portes=PORTES, feux=feux), ensure_ascii=False)
open(os.path.join(BAL, 'js/carte_data.js'), 'w').write('/* Produit par auteur/balade/carte.py */\nvar CARTE = ' + json_ + ';\n'); print(PORTES); print('\n'.join(''.join('#' if v else '.' for v in l) for l in bloque))
