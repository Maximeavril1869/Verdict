"""Personnages du monde : 24 x 36, trois directions (bas, haut, profil), trois poses."""
from pix import *
PEAU = {'hale': rampe('#d99a6c', '#5b2438', '#ffe9c4', 5, .5, .55), 'clair': rampe('#eeb890', '#7a3448', '#fff0d8', 5, .45, .5), 'brun': rampe('#a5663f', '#3a1730', '#ffd9a0', 5, .5, .45), 'pale': rampe('#cfd6e6', '#4a4a80', '#ffffff', 5, .5, .6)}
def r(c, **k): return rampe(c, n=5, k=k.get('k', .55), m=k.get('m', .45))
FICHES = {
 'nakht': dict(peau='hale', chev=r('#3a3440', m=.4), coupe='court', habit=r('#cbbf9f'), longue=True, cape=r('#3d5a78'), barbe_courte=True, ceint='#7a4a2c', bande=None, sand=r('#6a4a2c'), sac='#6a3f28'),
 'senou': dict(peau='brun', chev=r('#d8d4d8'), coupe='court', habit=r('#cdbf99'), pagne=True, ceint='#8a3a34', sand=r('#6a4a2c'), canne=True, sac='#7a3f30'),
 'pentaour': dict(peau='hale', chev=r('#1c1628', m=.3), coupe='long', habit=r('#efe8d8'), longue=True, ceint='#c9a24a', bande='#d9a94e', sand=r('#7a4a2c'), collier='#2f8f94'),
 'pretre': dict(peau='hale', chev=r('#c98a60'), coupe='rase', habit=r('#f2ecdc'), longue=True, ceint='#2f8f94', sand=r('#8a6a4a')),
 'pretre2': dict(peau='brun', chev=r('#a5663f'), coupe='rase', habit=r('#e6dcc4'), longue=True, ceint='#c9a24a', sand=r('#8a6a4a'), collier='#c9a24a'),
 'chanteuse': dict(peau='hale', chev=r('#1c1628', m=.3), coupe='long', habit=r('#ece0c8'), longue=True, ceint='#b5443a', bande='#2f8f94', sand=r('#6a4a2c'), collier='#b5443a'),
 'jardinier': dict(peau='brun', chev=r('#8a8080'), coupe='court', habit=r('#a8a070'), pagne=True, ceint='#5a4a2a', sand=r('#5a3820')),
 'enfant': dict(peau='brun', chev=r('#2a1c24'), coupe='rase', habit=r('#e8dcb8'), pagne=True, petit=True, ceint='#8a5a2c', sand=r('#6a4a2c'), meche=True),
 'ouvrier': dict(peau='brun', chev=r('#241a24', m=.3), coupe='court', habit=r('#d8c69a'), pagne=True, ceint='#7a4a2c', sand=r('#5a3820')),
 'scribe': dict(peau='hale', chev=r('#1c1628', m=.3), coupe='court', habit=r('#efe6cc'), pagne=True, ceint='#2f8f94', sand=r('#6a4a2c'), sac='#6a3f28'),
 'garde': dict(peau='brun', chev=r('#1c1628', m=.3), coupe='court', habit=r('#e8dcc0'), pagne=True, ceint='#b5443a', sand=r('#6a4a2c'), canne=True, bande='#b5443a'),
 'servante': dict(peau='brun', chev=r('#241a24', m=.3), coupe='chignon', habit=r('#d9c39a'), longue=True, ceint='#7a4a2c', sand=r('#6a4a2c')),
 'marchand': dict(peau='hale', chev=r('#1c1628', m=.3), coupe='court', habit=r('#a8404a'), longue=True, barbe=True, ceint='#e0b24a', bande='#e8d0a0', sand=r('#6a4a2c')),
}
def perso(f, d, p):
    """d : b (face), h (dos), d (profil droit) ; p : 0 repos, 1 et 2 marche"""
    I = Img(24, 36); P = PEAU[f['peau']]; H = f['habit']; C = f['chev']; S = f['sand']
    dy = 3 if f.get('petit') else 0; bob = 1 if p else 0; cx = 12
    pas = {0: (0, 0), 1: (-1, 2), 2: (2, -1)}[p]
    ty = 24 + dy - bob          # haut du torse ~ ty-4
    jambe = r('#7a4c2a') if f.get('bouc') else P
    # jambes
    if d in 'bh':
        for k, x in enumerate((9.3, 14.7)):
            l = max(0, pas[k]); I.cap(x, 28, x, 33 - l, 1.9, 1.6, jambe); I.ell(x, 33.6 - l, 2.3, 1.5, S)
    else:
        a = {0: 0, 1: 3, 2: -3}[p]
        for o, k in ((-a, .0), (a, .0)):
            I.cap(12, 28, 12 + o, 33 - abs(o) * .25, 1.9, 1.6, jambe); I.ell(12.7 + o, 33.7 - abs(o) * .25, 2.5, 1.5, S)
    if f.get('cape') and d != 'h': I.poly([(6, ty - 4), (18, ty - 4), (19.5, 31), (4.5, 31)], f['cape'], -.2, (0, -.2))
    # bras arrière (profil)
    bal = {0: 0, 1: 2, 2: -2}[p]
    if d == 'd': I.cap(12, ty - 2, 12 + bal * 1.3, ty + 4, 1.7, 1.5, P, amb=-.12)
    # chevelure ou voile derrière les épaules
    hy = 12.5 + dy - bob
    if d == 'b' and f['coupe'] == 'long': I.ell(cx, hy + 4, 7.6, 8, C, amb=-.18)
    if d == 'b' and f.get('voile'): I.ell(cx, hy + 4.5, 8.4, 9, f['voile'], amb=-.12)
    # robe / tunique
    bas = 33 if f.get('longue') else 29.5
    if d in 'bh':
        lg = 6.2 if f.get('longue') else 5.8
        I.tube([(cx, ty - 2.2, 4.6), (cx, ty + 2, 4.4), (cx, bas - 3, lg)], H)
        I.gomme((I.Y > bas + .5) & (np.abs(I.X - cx) < 9) & (I.id == I.n))
    else:
        lg = 5.2 if f.get('longue') else 4.8
        I.tube([(cx, ty - 2.2, 3.7), (cx, ty + 2, 3.6), (cx - .3, bas - 3, lg)], H)
        I.gomme((I.Y > bas + .5) & (I.id == I.n))
    if f.get('pagne'):
        if d in 'bh': I.tube([(cx, ty - 2.2, 4.6), (cx, ty + 2.4, 4.1)], P)
        else: I.tube([(cx, ty - 2.2, 3.7), (cx, ty + 2.4, 3.4)], P)
        if d == 'b': I.px([(cx - 2, ty), (cx + 1, ty)], P[1])
        n0 = I.n; I.poly([(cx - (4.6 if d != 'd' else 3.6), ty + 3), (cx + (4.6 if d != 'd' else 3.6), ty + 3), (cx + lg + .2, 30), (cx - lg - .2, 30)], H, .12, (-.25, 0), biseau=.2)
    if f.get('collier') and d != 'h':
        w = 5 if d == 'b' else 3
        for x in range(-w, w): I.px([(cx + x, ty - 4 + (2 if abs(x + .5) < w - 2 else 1)), (cx + x, ty - 5 + (2 if abs(x + .5) < w - 2 else 1))], f['collier'] if x % 2 else '#e8c75a')
    if f.get('longue'):
        I.trait(cx - 2, ty + 5, cx - 3, bas - 1, H[1]); I.trait(cx + 2, ty + 5, cx + 2, bas - 1, H[1])
    if f.get('plastron'):
        q = 4.7 if d != 'd' else 3.8; I.ell(cx, ty - .6, q, 4.2, f['plastron'])
        if d == 'b': I.trait(cx - 2, ty + .5, cx + 1, ty + .5, f['plastron'][1])
    w = 4 if d == 'd' else 5; I.rect(cx - w, ty + 3, w * 2, 1, f['ceint'])
    if f.get('cape') and d == 'h': I.poly([(6, ty - 4), (18, ty - 4), (19, 30), (5, 30)], f['cape'], 0, (0, -.2))
    # bras
    if d in 'bh':
        for k, sx in enumerate((-1, 1)):
            o = pas[k] * .6; I.cap(cx + sx * 5.2, ty - 2, cx + sx * 6.2, ty + 4 - o, 1.9, 1.5, P); I.ell(cx + sx * 5, ty - 2.2, 2.2, 2.2, f.get('plastron', P if f.get('pagne') else H), sep=False)
    else:
        I.cap(12, ty - 1.5, 12 - bal * 1.3, ty + 4.4, 1.9, 1.6, P); I.ell(12, ty - 2, 2.3, 2.4, f.get('plastron', P if f.get('pagne') else H))
    if f.get('sac'):
        if d == 'b': I.trait(cx - 4, ty - 3, cx + 4, ty + 4, f['sac'])
        if d == 'h': I.trait(cx + 4, ty - 3, cx - 4, ty + 4, f['sac'])
        if d == 'd': I.trait(cx - 2, ty - 4, cx + 2, ty + 4, f['sac'])
    # tête
    hy = 12.5 + dy - bob; hx_ = cx + (0 if d != 'd' else .5)
    I.ell(hx_, hy, 6.6, 6.4, P, amb=.06)
    if d == 'b':
        for sx in (-1, 1): I.ell(cx + sx * 6.4, hy + 1.2, 1.3, 1.6, P)
        oe = '#2a1a2e'
        I.rect(cx - 4, hy + .5, 2, 3, oe); I.rect(cx + 2, hy + .5, 2, 3, oe); I.px([(cx - 4, hy + .5), (cx + 2, hy + .5)], '#ffffff')
        I.px([(cx - 1, hy + 4.6), (cx, hy + 4.6)], mix(P[1], '#a02a3a', .4))
        I.px([(cx - 5, hy + 3.6), (cx + 4, hy + 3.6)], mix(P[3], '#e0605a', .35))
    if d == 'd':
        I.ell(hx_ + 6, hy + 2, 1.4, 1.2, P, sep=False); I.rect(hx_ + 3, hy + .5, 2, 3, '#2a1a2e'); I.px([(hx_ + 3, hy + .5)], '#ffffff')
        I.ell(hx_ - 1, hy + 1.6, 1.4, 1.8, P)
    if f.get('barbe'):
        if d == 'b': I.ell(cx, hy + 5.2, 4.6, 3.2, C, clip=lambda X, Y: Y > hy + 4.4); 
        if d == 'd': I.ell(hx_ + 3, hy + 5, 3.4, 3, C, clip=lambda X, Y: Y > hy + 4)
    if f.get('barbe_courte'):
        for x in range(-5, 6):
            for y in range(3, 7):
                X = (cx if d == 'b' else hx_ + 2) + x
                if d != 'h' and (x + y) % 2 == 0 and ((x / 5.6) ** 2 + (y / 6.4) ** 2) < 1 and not (y == 4 and abs(x) < 3): I.px([(X, hy + y)], mix(P[1], C[1], .6))
    co = f['coupe']
    if co == 'rase':
        if f.get('meche'): I.tube([(hx_ + (5 if d != 'd' else -3), hy - 4, 1.8), (hx_ + (7 if d != 'd' else -5), hy + 3, 1.4), (hx_ + (6 if d != 'd' else -5), hy + 7, 1)], C)
    elif co == 'chauve':
        for sx in ((-1, 1) if d != 'd' else (-1,)): I.ell(hx_ + sx * 5.6, hy + .5, 1.9, 3, C)
        if d == 'h': I.ell(cx, hy + 2, 6.6, 4, C, clip=lambda X, Y: Y > hy)
    elif d == 'b':
        I.ell(cx, hy - 2, 7.3, 6, C, clip=lambda X, Y: (Y < hy - 1.2) | ((np.abs(X - cx) > 5) & (Y < hy + 2.5)))
        if co == 'boucle':
            for x, y in ((-6, -3), (-4, -6.6), (0, -7.6), (4, -6.6), (6, -3), (-3, -1.8), (1, -2.2), (4, -1.8)): I.ell(cx + x, hy + y, 2.3, 2.1, C, sep=False)
        else: I.poly([(cx - 5, hy - 2), (cx - 1, hy - 3), (cx - 3, hy + .8)], C, .2, biseau=0, sep=False); I.poly([(cx - 1, hy - 3), (cx + 5.5, hy - 2), (cx + 4, hy + .6)], C, 0, biseau=0, sep=False)
        if co == 'long':
            for sx in (-1, 1): I.cap(cx + sx * 6.2, hy, cx + sx * 6.4, hy + 9, 1.7, 1.3, C)
        if co == 'tresse': I.cap(cx + 6, hy + 2, cx + 6.5, hy + 11, 1.9, 1.2, C)
        if co == 'chignon': I.ell(cx, hy - 8, 3, 2.6, C)
    elif d == 'h':
        I.ell(cx, hy - .6, 7.2, 7.2, C)
        if co == 'boucle':
            for x, y in ((-6, -3), (-4, -6.6), (0, -7.6), (4, -6.6), (6, -3), (-5, 2), (5, 2), (-2, 4.5), (2, 4.5), (0, 0), (-3, -1), (3, -2)): I.ell(cx + x, hy + y, 2.3, 2.1, C, sep=False)
        if co == 'long': I.tube([(cx, hy + 2, 6.4), (cx, hy + 11, 4.6)], C)
        if co == 'tresse': I.tube([(cx, hy + 4, 2.8), (cx, hy + 9, 2.4), (cx, hy + 15, 1.5)], C, motif=lambda T, Q: .35 * np.sign(np.sin(T * 1.6)))
        if co == 'chignon': I.ell(cx, hy - 5, 3.4, 3, C)
    else:
        I.ell(hx_ - 1, hy - 1.4, 7, 6.6, C, clip=lambda X, Y: (Y < hy - 1) | (X < hx_ - 1.6))
        I.ell(hx_ - 1, hy + 1.8, 1.4, 1.8, P)
        if co == 'boucle':
            for x, y in ((-7, -1), (-5.5, -5), (-2, -7.4), (2, -6.8), (5, -4), (-6, 3), (3.5, -2.2)): I.ell(hx_ + x, hy + y, 2.3, 2.1, C, sep=False)
        if co == 'long': I.tube([(hx_ - 4, hy + 1, 3.6), (hx_ - 5, hy + 11, 2.6)], C)
        if co == 'tresse': I.tube([(hx_ - 5, hy + 3, 2.4), (hx_ - 7 - bal * .4, hy + 9, 2), (hx_ - 7 - bal, hy + 14, 1.2)], C, motif=lambda T, Q: .35 * np.sign(np.sin(T * 1.6)))
        if co == 'chignon': I.ell(hx_ - 5.6, hy - 5, 3, 2.8, C)
    if f.get('voile') and d != 'b':
        if d == 'h': I.tube([(cx, hy - 1, 7.4), (cx, hy + 10, 7)], f['voile'])
        else: I.ell(hx_ - 2, hy - 1, 7, 7.4, f['voile'], clip=lambda X, Y: X < hx_ + 1); I.tube([(hx_ - 4, hy + 2, 4), (hx_ - 5, hy + 12, 3)], f['voile'])
    if f.get('voile') and d == 'b': I.ell(cx, hy - 3, 7.8, 5.6, f['voile'], clip=lambda X, Y: Y < hy - 4)
    if f.get('bande'):
        for x in range(int(cx - 6), int(cx + 6)):
            y = hy - 3 + (abs(x + .5 - cx) > 5); I.px([(x, y)], f['bande'])
    if f.get('laurier'):
        for x in range(-6, 7, 2): I.px([(cx + x, hy - 4 + abs(x) // 3), (cx + x, hy - 5 + abs(x) // 3)], '#7fb04a' if x % 4 else '#a8d060')
    if f.get('cornes'):
        K = r('#e8d8b0')
        if d == 'd': I.tube([(hx_ + 1, hy - 6, 1.6), (hx_ - 1, hy - 10, 1)], K)
        else:
            for sx in (-1, 1): I.tube([(cx + sx * 4, hy - 5.5, 1.7), (cx + sx * 5.5, hy - 9.5, 1)], K)
    if f.get('chapeau'):
        I.ell(hx_, hy - 3.6, 9.4, 2.5, f['chapeau']); I.ell(hx_, hy - 6, 5.6, 4, f['chapeau'], clip=lambda X, Y: Y < hy - 3.6)
    if f.get('casque'):
        K = f['casque']
        if d == 'b': I.ell(cx, hy - 1.5, 7.6, 7.2, K, clip=lambda X, Y: (Y < hy - 1) | (np.abs(X - cx) > 4.6))
        else: I.ell(hx_ - (.8 if d == 'd' else 0), hy - 1, 7.6, 7.4, K, clip=lambda X, Y: (Y < hy - 1) | (X < hx_ + 2) if d == 'd' else Y > -9)
        I.tube([(hx_ - (4 if d == 'd' else 0), hy - 6, 1.8), (hx_ + (2 if d == 'd' else 0), hy - 8.4, 1.8)], r('#c03a3a'))
    if f.get('canne') and d != 'h': I.trait(21, 16, 21, 34, '#7a5230'); I.px([(20, 16), (19, 17)], '#7a5230')
    return I.contour(.75)
def feuille(f):
    P = Image.new('RGBA', (24 * 9, 36))
    for i, d in enumerate('bhd'):
        for p in range(3): P.paste(perso(f, d, p).image(), ((i * 3 + p) * 24, 0))
    return P
if __name__ == '__main__':
    import os
    noms = list(FICHES); Q = Image.new('RGBA', (24 * 9, 36 * len(noms)))
    for k, n in enumerate(noms): Q.paste(feuille(FICHES[n]), (0, 36 * k))
    Q.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../balade/img/gens.png'), optimize=True); print(noms)
