"""Décors peints des lieux (vue de côté). Produit balade/img/l_<lieu>.webp via Chrome."""
import random, math, os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(ICI, '../../balade/img')
W, H = 1700, 834
DEFS = '''<defs>
<linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141433"/><stop offset=".35" stop-color="#43305c"/><stop offset=".62" stop-color="#a3506a"/><stop offset=".85" stop-color="#ee9458"/><stop offset="1" stop-color="#ffd08a"/></linearGradient>
<radialGradient id="soleil"><stop offset="0" stop-color="#fff3c4"/><stop offset=".12" stop-color="#ffd68c" stop-opacity=".95"/><stop offset=".45" stop-color="#ff9a58" stop-opacity=".38"/><stop offset="1" stop-color="#ff8040" stop-opacity="0"/></radialGradient>
<radialGradient id="feu"><stop offset="0" stop-color="#ffe6a0" stop-opacity=".95"/><stop offset=".25" stop-color="#ffa648" stop-opacity=".55"/><stop offset="1" stop-color="#ff6a20" stop-opacity="0"/></radialGradient>
<linearGradient id="mur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a3450"/><stop offset=".55" stop-color="#7e5358"/><stop offset="1" stop-color="#c0805e"/></linearGradient>
<linearGradient id="mur2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2140"/><stop offset="1" stop-color="#6b4654"/></linearGradient>
<linearGradient id="sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d98d5c"/><stop offset=".3" stop-color="#8c5458"/><stop offset="1" stop-color="#1e1630"/></linearGradient>
<linearGradient id="col" x1="0" x2="1"><stop offset="0" stop-color="#0c0a1a"/><stop offset=".6" stop-color="#1b1530"/><stop offset=".9" stop-color="#4a2f40"/><stop offset="1" stop-color="#d07a4c"/></linearGradient>
<linearGradient id="col2" x1="1" x2="0"><stop offset="0" stop-color="#0c0a1a"/><stop offset=".6" stop-color="#1b1530"/><stop offset=".9" stop-color="#4a2f40"/><stop offset="1" stop-color="#e08a54"/></linearGradient>
<linearGradient id="brume" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb070" stop-opacity="0"/><stop offset=".6" stop-color="#ffb070" stop-opacity=".42"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></linearGradient>
<linearGradient id="amur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2140"/><stop offset=".5" stop-color="#4c3650"/><stop offset="1" stop-color="#8a5a50"/></linearGradient>
<linearGradient id="asol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4e4e"/><stop offset=".45" stop-color="#4c3248"/><stop offset="1" stop-color="#17112a"/></linearGradient>
<linearGradient id="bois" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a86c44"/><stop offset="1" stop-color="#4c2c34"/></linearGradient>
<linearGradient id="terre" x1="0" x2="1"><stop offset="0" stop-color="#5a2f34"/><stop offset=".65" stop-color="#b0623c"/><stop offset="1" stop-color="#f0a468"/></linearGradient>
<linearGradient id="terreg" x1="1" x2="0"><stop offset="0" stop-color="#5a2f34"/><stop offset=".65" stop-color="#b0623c"/><stop offset="1" stop-color="#f0a468"/></linearGradient>
<linearGradient id="rai" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd890" stop-opacity=".6"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></linearGradient>
<linearGradient id="linge" x1="0" x2="1"><stop offset="0" stop-color="#6a6278"/><stop offset=".6" stop-color="#c8b4a4"/><stop offset="1" stop-color="#ffe0b0"/></linearGradient>
<linearGradient id="peau" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3a1e2c"/><stop offset=".6" stop-color="#7c4a3c"/><stop offset="1" stop-color="#c88a60"/></linearGradient>
<radialGradient id="vig" cx=".5" cy=".45" r=".72"><stop offset=".55" stop-color="#080614" stop-opacity="0"/><stop offset="1" stop-color="#080614" stop-opacity=".82"/></radialGradient>
<filter id="f3"><feGaussianBlur stdDeviation="3"/></filter><filter id="f12"><feGaussianBlur stdDeviation="12"/></filter><filter id="f26" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="main" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="3"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>
<filter id="fin" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="8"/><feDisplacementMap in="SourceGraphic" scale="3.4"/></filter>
<filter id="pinceau" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .09" numOctaves="4" seed="2"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .15  1.6 0 0 0 -.62"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 .55 0 0 0 -.2"/></filter>
</defs>'''
o = []
T = 'stroke="#0e0918" stroke-width="3" stroke-linejoin="round"'
def a(s): o.append(s)
def p(d, f, x=''): a(f'<path d="{d}" fill="{f}" {x}/>')
def r(x, y, w, h, f, x_=''): a(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{f}" {x_}/>')
def e(x, y, rx, ry, f, x_=''): a(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{f}" {x_}/>')
def l(d, c='#1a1028', w=2, op=1): a(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-opacity="{op}" stroke-linecap="round"/>')
def fin():
    a(f'<rect width="{W}" height="{H}" filter="url(#pinceau)" opacity=".26"/><rect width="{W}" height="{H}" fill="url(#vig)"/><rect width="{W}" height="{H}" filter="url(#grain)" opacity=".2" style="mix-blend-mode:overlay"/>')
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{DEFS}{"".join(o)}</svg>'; o.clear(); return s
def palme(x, y, s, c, c2, sx):
    p(f'M{x-5*s} {y} Q{x+6*s} {y-60*s} {x-2*s} {y-112*s} L{x+3*s} {y-112*s} Q{x+13*s} {y-60*s} {x+6*s} {y}Z', c)
    for A in range(0, 360, 30):
        q = math.radians(A + random.randint(-9, 9)); L = random.uniform(44, 62) * s; ex, ey = x + math.cos(q) * L, y - 112 * s + math.sin(q) * L * .55 + 18 * s; mx, my = x + math.cos(q) * L * .55, y - 112 * s + math.sin(q) * L * .6 - 13 * s
        p(f'M{x} {y-112*s} Q{mx:.0f} {my-5*s:.0f} {ex:.0f} {ey:.0f} Q{mx:.0f} {my+9*s:.0f} {x} {y-112*s}Z', c2 if math.cos(q) * (sx - x) > 0 else c)
def relief(cx, y, s, m):
    P = lambda L: 'M' + ' L'.join('%.0f %.0f' % (cx + m * u * s, y + v * s) for u, v in L) + 'Z'
    X = 'opacity=".42" stroke="#ffb878" stroke-opacity=".35" stroke-width="1.5"'
    for L in ([(-9, -121), (7, -121), (12, -108), (17, -101), (11, -99), (10, -88), (-8, -88)], [(-10, -122), (-4, -152), (6, -152), (9, -122)], [(-26, -84), (26, -84), (13, -26), (-13, -26)], [(-14, -26), (14, -26), (34, 30), (-16, 30)], [(-10, 30), (4, 30), (-10, 108), (4, 116), (-24, 116), (-24, 104)], [(12, 30), (28, 30), (38, 106), (54, 116), (24, 116)], [(24, -82), (56, -48), (52, -42), (18, -72)], [(-26, -82), (-34, -24), (-26, -24), (-16, -72)]): p(P(L), '#1d1430', X)
    l(f'M{cx+m*55*s:.0f} {y-128*s:.0f} L{cx+m*55*s:.0f} {y+116*s:.0f}', '#1d1430', 4, .5)
def glyphes(x0, y0, n, pas, c, op, s=1, vert=False, graine=1):
    R = random.Random(graine); a(f'<g stroke="{c}" fill="none" stroke-width="{2.2*s}" opacity="{op}" stroke-linecap="round" stroke-linejoin="round">')
    G = ['M0 6 C3 0 13 0 16 6 C13 12 3 12 0 6 M8 4 L8 8 M12 11 L16 17', 'M2 16 L2 4 Q2 0 6 0 L10 0 M2 9 L12 9 L12 16', 'M0 12 L4 6 L8 12 L12 6 L16 12', 'M8 0 A4 4 0 1 0 8.1 0 M8 8 L8 17 M2 12 L14 12', 'M0 14 Q4 2 10 4 L15 6 L10 8 Q8 14 14 16 L2 16', 'M1 2 L15 2 L15 14 L1 14Z M5 6 L11 6', 'M8 1 A7 7 0 1 0 8.1 1 M8 7 L8 9', 'M3 0 L3 17 M3 0 Q12 1 11 6 Q10 9 3 8']
    for i in range(n): X, Y = (x0, y0 + i * pas) if vert else (x0 + i * pas, y0); a(f'<path transform="translate({X:.0f} {Y:.0f}) scale({s})" d="{R.choice(G)}"/>')
    a('</g>')
def jarre(x, y, s, g='terre', marque=None, incl=0):
    a(f'<g transform="translate({x} {y}) rotate({incl}) scale({s})" {T}>'); p('M-13 -96 L13 -96 L11 -80 C34 -66 36 -28 14 0 L-14 0 C-36 -28 -34 -66 -11 -80Z', f'url(#{g})'); p('M-16 -102 L16 -102 L15 -94 L-15 -94Z', '#c88050'); l('M-27 -52 C-10 -46 10 -46 27 -52', '#2f6f7a', 5); 
    if marque: l(marque, '#1c1020', 2.6)
    a('</g>')
def porte():
    random.seed(5); r(0, 0, W, 620, 'url(#ciel)'); c = 870
    for _ in range(70): a(f'<circle cx="{random.randint(560,1180)}" cy="{random.randint(0,190)}" r="{random.choice([.7,1,1.6])}" fill="#fff0d0" opacity="{random.random()*.7:.2f}"/>')
    a('<g filter="url(#f12)" opacity=".55">')
    for _ in range(20): e(random.randint(500, 1250), random.randint(150, 400), random.randint(90, 240), random.randint(5, 13), random.choice(["#ffb27a", "#d8687a", "#6a3c68"]))
    a(f'</g><circle cx="{c}" cy="500" r="470" fill="url(#soleil)"/><g filter="url(#main)">')
    p(f'M{c-220} 520 L{c-120} 418 L{c-15} 520Z', '#b9606a'); p(f'M{c-120} 418 L{c-15} 520 L{c-92} 520Z', '#e0845e'); p(f'M{c-80} 520 L{c-12} 452 L{c+60} 520Z', '#a8566a'); p(f'M{c-12} 452 L{c+60} 520 L{c+6} 520Z', '#d67a5e')
    x = c - 290
    while x < c + 290:
        w, h = random.randint(22, 60), random.randint(14, 44); p(f'M{x} 530V{530-h}H{x+w}V530Z', random.choice(['#7c4260', '#8a4a60', '#6c3a5a']))
        if random.random() < .5: r(x + w // 2, 530 - h + 8, 4, 6, '#ffd080')
        x += w - 3
    for x, s in ((c - 205, .8), (c - 170, .6), (c + 130, .85), (c + 182, .65), (c + 60, .45)): palme(x, 532, s, '#3c2248', '#5a3050', c)
    a(f'</g><rect x="0" y="400" width="{W}" height="190" fill="url(#brume)"/><g filter="url(#fin)">')
    p('M-20 -10 L560 60 L610 560 L-20 640Z', 'url(#mur)'); p('M560 60 L590 78 L640 552 L610 560Z', '#f0a268'); p('M-20 -10 L570 48 L574 74 L-20 30Z', '#8a5a5c')
    p('M1720 -10 L1180 78 L1130 556 L1720 640Z', 'url(#mur2)'); p('M1180 78 L1156 92 L1102 550 L1130 556Z', '#e8955e'); p('M1720 -10 L1170 66 L1172 92 L1720 36Z', '#5c3e52')
    for i in range(1, 13):
        t = i / 13; l(f'M-20 {30+t*606:.0f} L{564+t*44:.0f} {74+t*486:.0f}', '#2a1a36', 2, .33); l(f'M1720 {36+t*600:.0f} L{1174-t*42:.0f} {92+t*464:.0f}', '#150e24', 2, .4)
    for i in range(25):
        x = 6 + i * 22; y = 1 + x * .1; p(f'M{x} {y:.0f} l13 1.5 l0 16 l-13 -1.5Z', ["#3c8088", "#c05a48", "#dca650"][i % 3], 'opacity=".8"'); x = 1192 + i * 20; y = 70 - (x - 1180) * .14; p(f'M{x} {y+4:.0f} l12 -2 l0 14 l-12 2Z', ["#2c5c6c", "#8a4040", "#a87a44"][i % 3], 'opacity=".75"')
    relief(420, 300, 1.55, 1); relief(1330, 318, 1.5, -1)
    for i in range(3): glyphes(150 + i * 44, 110 + i * 5, 6, 40, '#1d1430', .45, 1.7, True, i + 3)
    for x, s, k in ((588, 1, '#c8483c'), (1148, -1, '#2f8f94')):
        l(f'M{x} -10 L{x+s*28} 566', '#2a1830', 10); l(f'M{x+3} -10 L{x+s*28+3} 566', '#f0a468', 2); p(f'M{x+s*3} 14 C{x+s*50} 2 {x+s*70} 50 {x+s*112} 34 C{x+s*92} 70 {x+s*70} 84 {x+s*52} 78 C{x+s*34} 72 {x+s*22} 92 {x+s*7} 88Z', k); p(f'M{x+s*30} 18 C{x+s*56} 14 {x+s*70} 50 {x+s*98} 44 C{x+s*70} 58 {x+s*50} 44 {x+s*30} 18Z', '#ffb070', 'opacity=".45"')
    a('</g>'); p(f'M-10 545 L{W+10} 545 L{W+10} 834 L-10 834Z', 'url(#sol)')
    a('<g filter="url(#fin)">'); [l(f'M-10 {556+k*k*9+k*9} H{W+10}', '#1a1028', 2.4, .5) for k in range(6)]; [l(f'M{c+i*50} 546 L{c+i*230} 834', '#1a1028', 2.4, .5) for i in range(-11, 12)]
    a(f'</g><g filter="url(#f12)"><path d="M{c-60} 546 L{c+60} 546 L{c+240} 834 L{c-260} 834Z" fill="#ffc070" opacity=".42"/></g>')
    # poste de garde, à gauche
    a('<g filter="url(#f3)" fill="#0c0818" opacity=".6">'); e(330, 716, 260, 26, '#0c0818'); a('</g><g filter="url(#fin)">')
    l('M96 330 L104 700', '#1c1122', 13); l('M98 330 L107 700', '#a8683c', 4); l('M520 344 L512 690', '#1c1122', 13); l('M523 344 L515 690', '#d08850', 4)
    p('M56 338 L556 322 L590 374 L30 396Z', '#a87c50', T)
    for i in range(24): l(f'M{70+i*21} {338-i*.6:.0f} L{46+i*23.2:.0f} {394-i*.9:.0f}', '#5a3a3c', 2, .7)
    for i in range(14): l(f'M{44+i*40} {393-i*1.6:.0f} l{random.randint(-5,5)} {random.randint(10,24)}', '#8a6040', 4, .9)
    p('M120 660 L470 650 L500 704 L96 716Z', '#b08a58', T); [l(f'M{124+i*29} {660-i*.8:.0f} L{102+i*33} {714-i:.0f}', '#6a4a40', 1.8, .7) for i in range(1, 12)]; [l(f'M{112-i*4} {674+i*13} L{478+i*7} {664+i*13}', '#6a4a40', 1.8, .6) for i in range(3)]
    p('M176 670 C190 690 260 700 330 690 C380 684 410 690 430 676 C400 662 230 656 176 670Z', '#7a5a48', 'opacity=".45"')
    p('M126 640 C128 612 220 606 232 632 C238 654 214 668 176 668 C142 668 124 660 126 640Z', '#3f6a80', T); l('M140 640 C170 628 200 630 226 640 M136 652 C170 646 200 648 222 656', '#1c3448', 2.4); l('M208 616 C226 618 234 640 222 660', '#8ac0c8', 2.4)
    jarre(444, 676, .82, 'terre'); p('M476 676 C476 660 508 660 508 676 L502 690 L482 690Z', '#a8603c', T); e(566, 700, 34, 6, '#3a1c2c', 'opacity=".55"')
    a('</g>')
    # registre et clepsydre, à droite
    a('<g filter="url(#f3)">'); e(1300, 708, 90, 14, '#0c0818', 'opacity=".6"'); e(1476, 714, 80, 14, '#0c0818', 'opacity=".6"'); a('</g><g filter="url(#fin)">')
    l('M1268 560 L1256 706 M1336 560 L1350 706', '#1c1122', 12); l('M1267 560 L1255 704 M1335 560 L1349 704', '#a8683c', 4); p('M1240 470 L1356 462 L1366 566 L1246 576Z', '#e0c48c', T); p('M1240 470 L1254 469 L1260 575 L1246 576Z', '#fff0c0', 'opacity=".6"')
    for i in range(6): l(f'M1266 {490+i*13} l{random.randint(52,78)} -3', '#4a2c34', 2.6)
    p('M1424 560 L1532 560 L1516 690 L1440 690Z', 'url(#terreg)', T); e(1478, 560, 54, 13, '#2a4a60', T); e(1470, 558, 36, 6, '#6ab0c0', 'opacity=".6"'); [l(f'M{1436+i*2} {590+i*20} l{26} 0', '#2a1428', 3) for i in range(5)]; glyphes(1476, 584, 5, 20, '#2a1428', .8, .8, True, 9); p('M1430 690 L1526 690 L1534 712 L1422 712Z', '#6a4644', T)
    a('</g>'); 
    # brasero
    x, y, s = 1070, 640, .95; a(f'<circle cx="{x}" cy="{y-92*s}" r="{200*s}" fill="url(#feu)" opacity=".8"/>'); p(f'M{x-26*s} {y-66*s} L{x+26*s} {y-66*s} L{x+17*s} {y-44*s} L{x-17*s} {y-44*s}Z', '#2a1626'); [l(f'M{x+k*13*s} {y-46*s} L{x+k*24*s} {y}', '#2a1626', 5) for k in (-1, 0, 1)]
    a('<g filter="url(#fin)">'); p('M-30 -10 H70 L52 120 C48 300 56 600 70 850 H-30Z', 'url(#col)'); p(f'M{W+10} -10 H{W-70} L{W-54} 130 C{W-50} 320 {W-58} 620 {W-72} 850 H{W+10}Z', 'url(#col2)'); a('</g>')
    return fin()
def archives():
    random.seed(11); r(0, 0, W, 600, 'url(#amur)'); a('<g filter="url(#fin)">')
    for j in range(15): y = 96 + j * 32; l(f'M0 {y} H{W}', '#1a1230', 2, .32); [l(f'M{i*70+(j%2)*35} {y} v32', '#1a1230', 2, .22) for i in range(26)]
    r(0, 0, W, 60, '#231a38'); r(0, 60, W, 7, '#c88a54', 'opacity=".6"')
    for i in range(48): r(i * 36 + 6, 16, 20, 32, ['#2f6f78', '#a84a40', '#c89444'][i % 3], 'opacity=".6"')
    # peinture : Thot
    a('</g>'); a('<g opacity=".8" filter="url(#fin)">'); relief(1180, 270, 1.05, -1); a('</g><g filter="url(#fin)">')
    # rayonnages
    r(70, 108, 520, 452, '#1a1026', T); r(66, 100, 528, 14, 'url(#bois)', T); r(64, 108, 12, 456, '#7a4a38', T); r(584, 108, 12, 456, '#c07c4c', T)
    for j in range(5):
        Y = 108 + (j + 1) * 90; r(76, Y - 8, 508, 9, '#94603f', T)
        for i in range(6):
            X = 78 + i * 85
            if i: r(X - 4, Y - 90, 7, 84, '#6c4234', T)
            n = random.randint(3, 7) if not (i == 4 and j == 2) else 0
            for k in range(n):
                cx, cy = X + 16 + (k % 4) * 17 + (k // 4) * 8, Y - 17 - (k // 4) * 15; q = random.choice(['#e0c48c', '#cfae78', '#b89468', '#ecd6a4']); e(cx, cy, 8.4, 8.4, q, 'stroke="#1a1026" stroke-width="2"'); l(f'M{cx-3} {cy} a3 3 0 1 1 3 3', '#6a4640', 1.6)
                if random.random() < .4: l(f'M{cx} {cy+6} l{random.randint(-3,3)} 13', '#b5443a', 2.4)
            if random.random() < .3: r(X + 46, Y - 52, 26, 44, '#b87a4c', T); [l(f'M{X+51} {Y-44+z*8} h16', '#4a2c34', 1.8) for z in range(4)]
    # fenêtre à claustra
    r(690, 92, 118, 66, '#1a1026', T); r(696, 98, 106, 54, '#ffd890'); [r(704 + i * 17, 96, 8, 58, '#5a3c4c') for i in range(6)]; r(682, 156, 134, 11, '#b8805c', T)
    a('</g>'); p('M700 100 L806 100 L720 640 L380 760 Z', 'url(#rai)', 'filter="url(#f12)" opacity=".75"')
    # porte
    a('<g filter="url(#fin)">'); r(1462, 120, 196, 470, '#8a5c4c', T); r(1452, 104, 216, 22, '#c0503c', T); r(1488, 152, 146, 440, '#ffcf8a'); a('</g>'); a('<g filter="url(#f26)" opacity=".75">'); p('M1488 152 L1634 152 L1640 592 L1400 834 L1140 834Z', '#ffb868'); a('</g><g filter="url(#fin)">'); p('M1488 152 L1530 176 L1530 620 L1488 592Z', '#6a3c34', T); [r(1490, 200 + i * 84, 38, 6, '#d9a94e') for i in range(5)]; glyphes(1494, 107, 6, 23, '#ffe0a0', .8, .9, False, 4)
    p('M1540 590 L1600 480 L1634 470 L1634 592Z', '#e8955e', 'opacity=".5"')
    a('</g>'); p(f'M-10 572 L{W+10} 572 L{W+10} 834 L-10 834Z', 'url(#asol)'); r(0, 564, W, 10, '#1a1026', 'opacity=".7"')
    a('<g filter="url(#fin)">'); [l(f'M-10 {584+k*k*8+k*9} H{W+10}', '#120c20', 2.4, .5) for k in range(6)]; [l(f'M{850+i*76} 574 L{850+i*190} 834', '#120c20', 2.4, .4) for i in range(-9, 10)]; a('</g>')
    a('<g filter="url(#f26)">'); p('M1400 574 L1650 574 L1560 834 L1040 834Z', '#ffb060', 'opacity=".55"'); p('M700 574 L800 574 L640 834 L330 834Z', '#ffcf80', 'opacity=".22"'); a('</g>')
    # tablette des visiteurs
    a('<g filter="url(#fin)">'); l('M1350 236 L1350 262', '#1a1026', 4); p('M1298 262 L1402 262 L1406 396 L1294 396Z', '#dcbc84', T); p('M1390 262 L1402 262 L1406 396 L1392 396Z', '#fff0c0', 'opacity=".7"'); [l(f'M1310 {282+i*17} h{random.randint(50,72)}', '#4a2c34', 2.6) for i in range(4)]; glyphes(1311, 356, 4, 21, '#8a2f30', 1, .95, False, 22)
    # bureau
    a('</g><g filter="url(#f3)">'); e(1090, 712, 220, 18, '#0a0616', 'opacity=".6"'); a('</g><g filter="url(#fin)">')
    r(924, 536, 336, 20, 'url(#bois)', T); r(944, 556, 20, 146, '#5a3538', T); r(1222, 556, 20, 146, '#a86c44', T); r(964, 580, 258, 14, '#6a4038', T); r(1236, 556, 6, 146, '#ffc890', 'opacity=".5"')
    p('M1012 504 C1050 512 1104 512 1142 504 L1150 534 C1106 540 1048 540 1004 534Z', '#e8d09c', T); p('M996 502 C1004 494 1020 494 1022 504 L1016 536 C1008 542 994 540 990 534Z', '#cfae78', T); p('M1132 504 C1134 494 1150 494 1158 502 L1164 534 C1160 540 1146 542 1138 536Z', '#ecd6a4', T); [l(f'M{1030-i} {515+i*7} C1050 {517+i*7} 1090 {517+i*7} {1122+i} {515+i*7}', '#4a2c34', 1.9) for i in range(3)]; l('M1060 529 l34 0', '#b5443a', 3)
    r(1172, 520, 34, 16, '#5a3428', T); e(1180, 520, 4, 3, '#b5443a'); e(1194, 520, 4, 3, '#1a1026'); l('M1200 518 L1222 488 M1204 519 L1230 498', '#d8b070', 3)
    e(972, 528, 19, 8, 'url(#terre)', T); p('M960 524 C958 512 966 508 968 494 C976 504 978 514 974 524Z', '#ffd070'); a('</g><circle cx="968" cy="508" r="190" fill="url(#feu)" opacity=".62"/><g filter="url(#fin)">')
    # coffret sur son support
    r(806, 610, 92, 12, 'url(#bois)', T); l('M816 622 L810 700 M888 622 L894 700', '#3a2430', 10); p('M802 548 L902 548 L898 610 L806 610Z', '#8a4c34', T); p('M796 532 L908 532 L902 550 L802 550Z', '#c07c4c', T); [e(822 + i * 20, 580, 8, 8, '#d9a94e', 'stroke="#1a1026" stroke-width="2.4"') for i in range(4)]; r(804, 562, 96, 4, '#d9a94e'); r(804, 596, 96, 4, '#d9a94e')
    # natte et corps d'Ipy
    a('</g><g filter="url(#f3)">'); e(560, 732, 250, 22, '#0a0616', 'opacity=".6"'); a('</g><g filter="url(#fin)">')
    p('M360 688 L742 680 L784 728 L324 738Z', '#a8855a', T); [l(f'M{374+i*30} {688-i*.7:.0f} L{342+i*35.5:.0f} {737-i*.8:.0f}', '#5a4040', 1.8, .7) for i in range(1, 12)]
    p('M686 700 L770 706 C782 708 782 716 768 716 L684 716Z', 'url(#peau)', T); p('M694 688 L764 692 C778 692 778 702 764 703 L690 704Z', 'url(#peau)', T); p('M548 674 C590 664 660 674 704 682 L706 716 C650 722 580 722 540 716Z', 'url(#linge)', T); l('M580 676 L576 716 M618 674 L622 718 M660 678 L664 717', '#4a4058', 2)
    p('M452 690 C470 670 520 668 552 676 L548 716 C510 720 470 718 450 710Z', 'url(#peau)', T); p('M470 706 C440 716 410 712 384 704 L380 712 C410 726 452 728 478 718Z', 'url(#peau)', T); p('M402 690 C400 670 424 662 440 670 C456 676 460 700 446 708 C424 714 404 710 402 690Z', 'url(#peau)', T); p('M408 676 C414 658 446 658 456 676 C462 690 458 704 450 706 C448 690 436 678 408 676Z', '#0f0b1a')
    # rapport du médecin sur tabouret
    a('</g><g filter="url(#fin)">'); r(252, 650, 84, 10, 'url(#bois)', T); l('M262 660 L256 722 M326 660 L334 722', '#4a2c34', 8); p('M262 632 C262 624 272 624 274 632 L322 632 C330 632 330 648 322 648 L268 648 C260 648 260 636 262 632Z', '#ecd6a4', T); l('M280 638 h34 M280 643 h26', '#6a4640', 1.8); l('M298 630 l0 20', '#b5443a', 3)
    # repas
    r(90, 662, 136, 11, 'url(#bois)', T); l('M104 672 L98 724 M212 672 L220 724', '#4a2c34', 9); jarre(118, 662, .8, 'terre', 'M-10 -34 L-10 -18 L10 -18 M-4 -34 L-4 -24 M4 -36 L8 -22'); p('M148 662 C148 640 192 638 196 662Z', '#d0985c', T); p('M182 646 L198 650 L196 662 L178 662Z', '#f0d098', T); p('M202 646 L222 646 L218 662 L206 662Z', '#a8603c', T)
    p('M232 752 C228 736 250 730 262 738 C272 746 264 760 250 760 C240 760 234 758 232 752Z', '#a86444', T); l('M240 746 l8 -4 M244 752 l10 -5 M243 743 l8 -4', '#3a1c28', 2)
    # scellé brisé devant la porte
    for x, y, s in ((1470, 742, 1), (1502, 752, .7), (1448, 756, .6), (1524, 738, .5)): p(f'M{x} {y} l{16*s} {-9*s} l{18*s} {5*s} l{2*s} {11*s} l{-20*s} {8*s}Z', '#a8603c', T)
    l('M1420 760 C1440 744 1452 764 1476 760 C1500 758 1506 770 1540 764', '#e0c48c', 4)
    a('</g>'); return fin()
LIEUX = {'porte': porte, 'archives': archives}
if __name__ == '__main__':
    from playwright.sync_api import sync_playwright; import io; from PIL import Image
    with sync_playwright() as q:
        b = q.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); c = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=1.4)
        for n in sys.argv[1:] or LIEUX:
            c.set_content('<style>body{margin:0}</style>' + LIEUX[n]()); c.wait_for_timeout(300); i = Image.open(io.BytesIO(c.screenshot())).convert('RGB'); f = os.path.join(IMG, 'l_%s.webp' % n); i.save(f, quality=84, method=6); print(n, i.size, os.path.getsize(f) // 1024, 'Ko'); i.resize((W, H)).save('/tmp/l_%s.png' % n)
