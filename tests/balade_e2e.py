"""Joue l'essai en entier dans Chrome, aux gestes réels. python3 tests/balade_e2e.py [dossier des captures]"""
from playwright.sync_api import sync_playwright
import subprocess, time, sys, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
S = subprocess.Popen(['python3', '-m', 'http.server', '8124', '--directory', R], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
TAILLES = {'ipad': (1194, 834, 2), 'ipadp': (834, 1194, 2), 'iphone': (393, 852, 3), 'iphonel': (852, 393, 3)}
def joue(b, nom, w, h, d):
    c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=d, has_touch=True, service_workers='block'); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.on('console', lambda m: er.append(m.text) if m.type == 'error' else None)
    shot = lambda n: (g.wait_for_timeout(250), g.screenshot(path=f'{OUT}/{nom}_{n}.jpg', type='jpeg', quality=80, scale='css'))
    def lit(veut=None, cap=None):
        """fait avancer le dialogue ; choisit la première réponse contenant un des textes voulus"""
        for _ in range(140):
            if not g.evaluate('Dialogue.ouvert'): return
            if g.locator('#dialogue .choix button:visible').count():
                if cap: shot(cap); cap = None
                L = g.locator('#dialogue .choix button').all_inner_texts(); i = None
                dep = g.evaluate("[...document.querySelectorAll('#dialogue .choix button')].every(b=>{const r=b.getBoundingClientRect(),c=b.closest('.cadre').getBoundingClientRect();return r.right<=c.right+1&&r.left>=c.left-1})"); assert dep, 'choix qui déborde'
                for v in list(veut or []):
                    i = next((k for k, t in enumerate(L) if v in t), None)
                    if i is not None: veut.remove(v); break
                if i is None: i = next((k for k, t in enumerate(L) if 'Le laisser' in t), 0)
                g.locator('#dialogue .choix button').nth(i).tap(); g.wait_for_timeout(60)
                if g.locator('#plein.obs').is_visible(): observe(cap='obs')
            else:
                g.evaluate("document.getElementById('dialogue').click()"); g.wait_for_timeout(25)
        raise AssertionError('dialogue sans fin : ' + g.locator('#dialogue').inner_text())
    def observe(cap=None):
        q = g.evaluate("(()=>{const o=Donnees.OBS[Lieu.id==='porte'?'senou':'pentaour'].details,s=document.querySelector('.loupe svg'),m=s.getScreenCTM();return Object.values(o).map(([x,y])=>[x*m.a+m.e,y*m.d+m.f])})()")
        for x, y in q[:4]: g.touchscreen.tap(x, y); g.wait_for_timeout(40)
        assert g.locator('.cote li').count() >= 3, 'détails non touchés'
        if cap: shot(cap)
        g.locator('[data-r=conclure]').tap(); g.locator('.cote .choix button').nth(1 if g.evaluate("Lieu.id==='porte'") else 2).tap(); g.wait_for_timeout(60)
    def zone(z, veut=None, attend=True):
        g.evaluate(f"Lieu.zone('{z}')"); g.wait_for_function("Dialogue.ouvert||!document.getElementById('plein').hidden", timeout=9000)
        if attend: g.wait_for_timeout(60); lit(veut)
    def carte(n): g.evaluate("(n=>{const p=Carte.porteDe(n);Carte.va(p[0],p[1]-1)})('%s')" % n)
    g.goto('http://localhost:8124/balade/'); g.wait_for_selector('#nouveau:visible'); shot('titre'); g.locator('#nouveau').tap(); g.wait_for_function('Dialogue.ouvert'); shot('intro'); lit(); g.wait_for_timeout(300); shot('carte')
    # vrai toucher : marcher vers le haut
    y0 = g.evaluate('Carte.h.y'); g.touchscreen.tap(w / 2, h * .32); g.wait_for_timeout(700); assert g.evaluate('Carte.h.y') < y0 - 1, 'le toucher ne fait pas marcher'
    g.evaluate('Carte.va(23,26.5)'); g.wait_for_function('Dialogue.ouvert', timeout=20000); g.wait_for_timeout(500); shot('dial'); lit(['mérité pire', 'Le repas d', 'Raconte-moi ta nuit', 'personne ne te demande', 'L’observer'] if nom != 'iphonel' else ['mérité pire', 'Raconte-moi ta nuit', 'Tu mens'], 'choix')
    g.wait_for_timeout(2500); shot('porte')
    for z in ('poste', 'registre_porte', 'clepsydre'): zone(z)
    g.evaluate("Lieu.qui('senou')"); g.wait_for_function('Dialogue.ouvert', timeout=9000); lit(['Parlons de ton poste', 'dire'] if False else ['Parlons de ton poste', 'Je ne l’écrirai pas', 'Comment tiens-tu'], 'hub')
    g.locator('#sortir').tap(); g.wait_for_function("Etat.E.lieu==='carte'"); g.wait_for_timeout(700)
    carte('culte'); g.wait_for_function('Dialogue.ouvert', timeout=30000); shot('ferme'); lit()
    carte('archives'); g.wait_for_function("Etat.E.lieu==='archives'&&Dialogue.ouvert", timeout=30000); g.wait_for_timeout(300); lit(['Clair comme', 'Raconte-moi l’ouverture', 'L’observer', 'Tu l’aimais bien'], 'pent')
    zone('rapport'); zone('corps', ['Remonter']); zone('rapport')
    for z in ('scelle', 'fenetre', 'plateau', 'bouchon', 'rayons', 'visiteurs'): zone(z)
    zone('registre', ['Approcher']); g.wait_for_timeout(300); g.locator('#chercher').tap(); shot('archives')
    zone('coffret', attend=False); shot('coffret'); g.locator('[data-r=ouvrir]').tap(); g.wait_for_timeout(100); assert not g.evaluate("Etat.cond('p:ostracon')")
    for i in range(4):
        for _ in range(6):
            if g.evaluate(f"Donnees.COFFRET.signes[Etat.E.coffret[{i}]]===Donnees.COFFRET.reponse[Donnees.COFFRET.encoches[{i}]]"): break
            g.locator('.disque').nth(i).tap(); g.wait_for_timeout(30)
    g.locator('[data-r=ouvrir]').tap(); g.wait_for_function('Dialogue.ouvert'); lit()
    g.locator('#deducB').tap(); T = lambda p: g.locator(f'[data-p={p}]').tap()
    T('corps'); T('clepsydre'); assert g.locator('.non').count()
    for a, z, k in (('scelle', 'fenetre', 1), ('bouchon', 'plateau', 1), ('registre', 'ostracon', 0)): T(a); T(z); (shot('deduc') if a == 'registre' else None); g.locator(f'[data-c="{k}"]').tap()
    for o in ('pieces', 'notes', 'nakht'): g.locator(f'[data-o={o}]').tap(); shot(o)
    deb = g.evaluate("document.documentElement.scrollWidth>innerWidth"); assert not deb, 'déborde'
    g.locator('[data-r=x]').tap(); g.locator('#sortir').tap(); g.wait_for_function("Dialogue.ouvert", timeout=9000); shot('fin'); lit()
    P = g.evaluate('Etat.E.pieces.length'); g.reload(); g.locator('#reprendre').tap(); g.wait_for_timeout(800); assert g.evaluate('Etat.E.pieces.length') == P; shot('cour')
    print(nom, 'terminé,', P, 'pièces, erreurs :', er); c.close(); return not er
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); ok = all([joue(b, n, *t) for n, t in TAILLES.items() if len(sys.argv) < 3 or n in sys.argv[2:]]); sys.exit(0 if ok else 1)
finally: S.kill()
