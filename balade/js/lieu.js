/* Un lieu peint, vu de côté : Nakht marche de gauche à droite, on touche ce qu'on veut examiner. */
var Lieu = (function () {
  'use strict';
  const W = 1700, H = 834, el = document.getElementById('lieu'); let L = null, id = null, svg = null, nk = null, x = 0, but = null, fin = null, dir = 1, m = 0, last = 0, actif = false, cam = null, vise = null, tps = 0, sc = 1, mont = 0;
  const flamme = (x, y, s, i) => `<g class="flamme" transform="translate(${x} ${y}) scale(${s})"><circle r="150" cy="-30" fill="url(#gFeu)"/><g class="fl"><path d="M-21 0 C-30 -30 -10 -36 -8 -72 C8 -52 6 -40 14 -50 C30 -24 22 -10 20 0Z" fill="#ff7a28"/><path d="M-12 0 C-17 -22 -2 -26 0 -48 C14 -28 14 -12 11 0Z" fill="#ffe08a"/></g></g>`;
  function dansCadre() { const vw = innerWidth, vh = innerHeight; sc = Math.max(vh / H, vw / W); return [vw / sc, vh / sc]; }
  function ouvre(n) {
    id = n; L = Donnees.LIEUX[n]; x = L.depart; dir = L.dir || (n === 'archives' ? -1 : 1); but = fin = vise = null; cam = null;
    el.innerHTML = `<svg class="scene" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="gFeu"><stop offset="0" stop-color="#ffd890" stop-opacity=".55"/><stop offset="1" stop-color="#ff6a20" stop-opacity="0"/></radialGradient></defs><image href="img/l_${n}.webp?v=${APP_VERSION}" width="${W}" height="${H}" preserveAspectRatio="none"/>${L.feux.map((f, i) => flamme(f[0], f[1], f[2], i)).join('')}<defs><linearGradient id="gBas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120d20" stop-opacity="0"/><stop offset="1" stop-color="#120d20"/></linearGradient></defs><rect x="-10" y="724" width="${W + 20}" height="111" fill="url(#gBas)" opacity=".85"/><rect x="-10" y="833" width="${W + 20}" height="600" fill="#120d20"/><g class="zones"></g><g class="gens">${L.gens.map(g => `<g class="qui" data-g="${g.id}" transform="translate(${g.x} ${L.sol}) scale(${-1.12 * (g.sc || 1)} ${1.12 * (g.sc || 1)})"><ellipse rx="54" ry="9" fill="#0a0616" opacity=".5"/><g class="vit">${Figures.profil(g.id)}</g><rect x="-60" y="-320" width="140" height="330" fill="transparent"/></g>`).join('')}</g><g class="nakht"><ellipse rx="54" ry="9" fill="#0a0616" opacity=".5"/><g class="vit">${Figures.profil('nakht')}</g></g></svg>`;
    svg = el.querySelector('.scene'); nk = el.querySelector('.nakht'); nk.j1 = nk.querySelector('.jAr'); nk.j2 = nk.querySelector('.jAv'); nk.co = nk.querySelector('.corps'); nk.te = nk.querySelector('.tete'); nk.ca = nk.querySelector('.cape'); nk.br = nk.querySelector('.bras'); zones(); tic1(0); }
  function zones() { if (!L) return; const G = svg.querySelector('.zones'); G.innerHTML = L.zones.filter(z => Etat.cond(z.si)).map(z => { const [a, b, w, h] = z.z, vu = Etat.E.vues[id + ':' + z.id]; return `<g class="zone${vu ? ' vu' : ''}" data-z="${z.id}"><rect x="${a - 10}" y="${b - 10}" width="${w + 20}" height="${h + 20}" rx="14" fill="transparent"/><g class="pt" transform="translate(${a + w / 2} ${b + h / 2})"><circle class="halo" r="22"/><circle class="coeur" r="7"/></g></g>`; }).join(''); }
  const boite = () => { const [w, h] = dansCadre(); return [w, h]; };
  function versMonde(px) { return px / sc + cam; }
  const borne = v => Math.max(110, Math.min(W - 110, v));
  function va(X, f) { but = borne(X); fin = f || null; }
  function agitZone(z) { va(z.x, () => { const v = id + ':' + z.id, deja = Etat.E.vues[v], cx = z.z[0] + z.z[2] / 2; dir = cx < x ? -1 : 1; Etat.E.vues[v] = 1; zones(); if (z.eclats && !Etat.cond('p:caricature')) Eclats.ouvre(); else if (z.eclats) Dialogue.lance('e_caricature_ok'); else if (z.coffret) { Etat.E.f.vu_coffret = 1; if (Etat.cond('p:ostracon')) Dialogue.lance('e_coffret_vide'); else Coffret.ouvre(); } else Dialogue.lance(deja && z.re ? z.re : z.n); }); }
  function agitQui(g) { const c = g.x > x ? g.x - 185 : g.x + 185; va(c, () => { dir = g.x > x ? 1 : -1; tourne(g); parle(g); }); }
  function tourne(g) { const q = svg.querySelector(`[data-g="${g.id}"]`); q.setAttribute('transform', `translate(${g.x} ${L.sol}) scale(${(x < g.x ? -1.12 : 1.12) * (g.sc || 1)} ${1.12 * (g.sc || 1)})`); }
  function parle(g) { Dialogue.lance(Etat.cond(g.deja) ? g.suite : g.debut, { milieu: (x + g.x) / 2 }); if (g.id !== 'senou') Etat.E.f['vu_' + g.id] = 1; }
  function accueille(n) { const g = L.gens.find(g => g.id === n); if (g) agitQui(g); }
  el.addEventListener('click', e => {
    if (!actif || App.occupe()) return; const z = e.target.closest('.zone'), q = e.target.closest('.qui');
    if (q) return agitQui(L.gens.find(g => g.id === q.dataset.g)); if (z) return agitZone(L.zones.find(k => k.id === z.dataset.z)); va(versMonde(e.clientX));
  });
  let tm; function cherche() { el.classList.add('cherche'); clearTimeout(tm); tm = setTimeout(() => el.classList.remove('cherche'), 2600); }
  function tic1(dt) {
    let va_ = false; if (but !== null && !App.occupe()) { const d = but - x, v = .33 * dt; if (Math.abs(d) <= v + .5) { x = but; but = null; const f = fin; fin = null; if (f) f(); } else { dir = d > 0 ? 1 : -1; x += dir * v; va_ = true; const a = m; m += dt; if (Math.floor(a / 330) !== Math.floor(m / 330)) Son.pas(); } }
    const s = va_ ? Math.sin(m / 330 * Math.PI) : 0, r = Math.sin(tps / 1100) * 1.2, hb = va_ ? -Math.abs(Math.cos(m / 330 * Math.PI)) * 4 : 0;
    nk.setAttribute('transform', `translate(${x.toFixed(1)} ${L.sol}) scale(${1.12 * dir} 1.12)`); nk.j1.setAttribute('transform', `rotate(${(-s * 15).toFixed(1)} 0 -110)`); nk.j2.setAttribute('transform', `rotate(${(s * 15).toFixed(1)} 0 -110)`); nk.co.setAttribute('transform', `translate(0 ${hb.toFixed(1)})`); nk.te.setAttribute('transform', `translate(0 ${(hb + (va_ ? 0 : r * .5)).toFixed(1)})`); nk.ca.setAttribute('transform', `skewX(${(va_ ? 5 + Math.sin(m / 165) * 2 : r * .5).toFixed(1)}) translate(${va_ ? 18 : 0} 0)`); nk.br.setAttribute('transform', `rotate(${(-s * 13).toFixed(1)} 12 -205)`);
    svg.querySelectorAll('.qui .tete').forEach((t, i) => t.setAttribute('transform', `translate(0 ${(Math.sin(tps / 1300 + i) * .9).toFixed(2)})`)); svg.querySelectorAll('.fl').forEach((f, i) => f.setAttribute('transform', `scale(${(1 + Math.sin(tps / 70 + i) * .06).toFixed(3)} ${(1 + Math.sin(tps / 97 + i) * .09).toFixed(3)})`));
    if (!Dialogue.ouvert) L.gens.forEach(g => { if (Math.abs(g.x - x) > 60) tourne(g); });
    svg.querySelectorAll('.zone').forEach(z => { const k = L.zones.find(q => q.id === z.dataset.z); z.classList.toggle('pres', Math.abs(k.z[0] + k.z[2] / 2 - x) < 330); });
    const [w, h] = boite(), c = Dialogue.milieu(), t = Math.max(0, Math.min(W - w, (c === null ? x + dir * 40 : c) - w / 2)); cam = cam === null ? t : cam + (t - cam) * Math.min(1, dt / 260); const mt = c === null ? 0 : h * (w < h ? .24 : .17); mont += (mt - mont) * Math.min(1, dt / 260); svg.setAttribute('viewBox', `${cam.toFixed(1)} ${((H - h) * .75 + mont).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
  }
  function tic(ms) { requestAnimationFrame(tic); const dt = Math.min(50, ms - (last || ms)); last = ms; if (actif && svg) { tps += dt; tic1(dt); } }
  requestAnimationFrame(tic);
  function montre(v) { actif = v; el.hidden = !v; if (!v) { el.innerHTML = ''; svg = null; L = null; } }
  return { ouvre, montre, cherche, zones, accueille, zone: z => agitZone(L.zones.find(k => k.id === z)), qui: g => agitQui(L.gens.find(q => q.id === g)), va, get x() { return x; }, get id() { return id; }, get repos() { return but === null; } };
})();
