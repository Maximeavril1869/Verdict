/* La carte du temple, vue de dessus : on touche où aller, ou on garde le doigt posé pour marcher. */
var Carte = (function () {
  'use strict';
  const T = 24, cv = document.getElementById('carte'), cx = cv.getContext('2d'); let W = 0, H = 0, ech = 3, img = {}, actif = false, last = 0, tps = 0;
  const h = { x: 22.5, y: 39.5, d: 'b', p: 0, m: 0 }; let chemin = null, cible = null, tenu = null, touches = {}, gens = [], bulle = null, repere = null, arrivee = null;
  const NOMS = ['nakht', 'senou', 'pentaour', 'pretre', 'pretre2', 'chanteuse', 'jardinier', 'enfant', 'ouvrier', 'scribe', 'garde', 'servante', 'marchand'];
  const mur = (x, y) => x < 0 || y < 0 || x >= CARTE.l || y >= CARTE.h || CARTE.murs[y][x] === '#';
  const libre = (x, y) => { const r = .28; for (const [a, b] of [[-r, -.18], [r, -.18], [-r, .2], [r, .2]]) if (mur(Math.floor(x + a), Math.floor(y + b))) return false; return true; };
  const charge = s => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = s + '?v=' + APP_VERSION; });
  async function prepare() {
    [img.sol, img.dessus, img.gens] = await Promise.all(['img/carte.png', 'img/dessus.png', 'img/gens.png'].map(charge));
    gens = Donnees.PASSANTS.map(p => ({ p, x: p.x + .5, y: p.y + .5, d: 'b', t: 1000 + Math.random() * 3000, n: 0, m: 0 })).concat([['senou', 'porte', 26.5, 25.3], ['jardinier', 'bassin', 9.6, 23.4], ['marchand', 'marche', 39.6, 21.3]].map(([i, lieu, x, y]) => ({ p: { i, lieu, r: 0, x, y }, x, y, d: 'b', t: 1e12, n: 0, m: 0 })));
  }
  function taille() { const d = window.devicePixelRatio || 1, w = innerWidth, v = innerHeight; ech = Math.max(1, Math.round(d * Math.max(1.7, Math.min(3, Math.min(w, v) / 290)))); W = Math.ceil(w * d / ech); H = Math.ceil(v * d / ech); cv.width = W; cv.height = H; cv.style.width = W * ech / d + 'px'; cv.style.height = H * ech / d + 'px'; cx.imageSmoothingEnabled = false; }
  const cam = () => { const f = (c, v, m) => m <= v ? (m - v) / 2 : Math.max(0, Math.min(m - v, c - v / 2)); return [Math.round(f(h.x * T, W, CARTE.l * T)), Math.round(f(h.y * T - 16, H, CARTE.h * T))]; };
  function versCase(px, py) { const d = window.devicePixelRatio || 1, [a, b] = cam(); return [(px * d / ech + a) / T, (py * d / ech + b) / T]; }
  /* plus court chemin en huit directions, puis lissé */
  function trouve(tx, ty) {
    const s = [Math.floor(h.x), Math.floor(h.y)]; let g = [Math.floor(tx), Math.floor(ty)]; const L = CARTE.l, k = (x, y) => y * L + x, vu = new Map([[k(s[0], s[1]), null]]), co = new Map([[k(s[0], s[1]), 0]]), F = [[0, s[0], s[1]]]; let best = s, bd = 1e9;
    while (F.length) { let i = 0; for (let j = 1; j < F.length; j++) if (F[j][0] < F[i][0]) i = j; const [, x, y] = F.splice(i, 1)[0], di = Math.hypot(x - g[0], y - g[1]); if (di < bd) { bd = di; best = [x, y]; } if (!di) break; if (vu.size > 2600) break;
      for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (mur(X, Y) || dx && dy && (mur(X, y) || mur(x, Y))) continue; const c = co.get(k(x, y)) + (dx && dy ? 1.414 : 1), q = k(X, Y); if (co.has(q) && co.get(q) <= c) continue; co.set(q, c); vu.set(q, [x, y]); F.push([c + Math.hypot(X - g[0], Y - g[1]), X, Y]); } }
    const R = []; let c = best; while (c && !(c[0] === s[0] && c[1] === s[1])) { R.unshift([c[0] + .5, c[1] + .6]); c = vu.get(k(c[0], c[1])); }
    const O = []; let p = [h.x, h.y], i = 0; while (i < R.length) { let j = R.length - 1; for (; j > i; j--) { const n = Math.ceil(Math.hypot(R[j][0] - p[0], R[j][1] - p[1]) * 5); let ok = true; for (let z = 1; z <= n; z++) if (!libre(p[0] + (R[j][0] - p[0]) * z / n, p[1] + (R[j][1] - p[1]) * z / n)) { ok = false; break; } if (ok) break; } O.push(R[j]); p = R[j]; i = j + 1; }
    return O;
  }
  const porteDe = n => { const p = CARTE.portes[n]; return [p[0] + (n === 'porte' ? .5 : 0), p[1] + .55]; };
  function va(x, y) {
    arrivee = null; let q = gens.find(g => Math.abs(g.x - x) < .8 && y > g.y - 1.6 && y < g.y + .5), n = null;
    if (!q) for (const [k, p] of Object.entries(CARTE.portes)) { const X = p[0] + (k === 'porte' ? .5 : 0); if (Math.abs(x - X) < (k === 'porte' ? 2.2 : 1.3) && y > p[1] - 2.8 && y < p[1] + .9) n = k; }
    if (q) { arrivee = { q }; const a = Math.atan2(h.y - q.y, h.x - q.x); let o = [q.x + Math.cos(a) * 1.1, q.y + Math.sin(a) * .9]; if (!libre(...o)) o = [q.x, q.y + 1]; chemin = trouve(...o); }
    else if (n) { arrivee = { n }; const c = porteDe(n); chemin = trouve(...c); chemin.push(c); }
    else { chemin = trouve(x, y); if (!mur(Math.floor(x), Math.floor(y)) && libre(x, y) && chemin.length) chemin[chemin.length - 1] = [x, y]; }
    repere = { x, y, t: tps };
  }
  function parle(g) { if (g.p.lieu) { App.entre(g.p.lieu); return; } const L = g.p.t; bulle = { g, s: L[g.n++ % L.length], t: tps }; g.d = h.x < g.x ? 'g' : 'd'; if (Math.abs(h.y - g.y) > Math.abs(h.x - g.x)) g.d = h.y < g.y ? 'h' : 'b'; g.t = tps + 5000; g.v = null; affBulle(); }
  const B = document.getElementById('bulle');
  function affBulle() { if (!bulle || !actif) { B.hidden = true; return; } const d = window.devicePixelRatio || 1, [a, b] = cam(), X = (bulle.g.x * T - a) * ech / d, Y = (bulle.g.y * T - 34 - b) * ech / d; B.hidden = false; B.textContent = bulle.s; const w = B.offsetWidth; B.style.left = Math.max(12, Math.min(innerWidth - w - 12, X - w / 2)) + 'px'; B.style.top = Math.max(70, Y - B.offsetHeight - 6) + 'px'; }
  function bouge(dx, dy, dt) {
    const l = Math.hypot(dx, dy); if (l < .01) return false; const v = .0048 * dt; dx = dx / l * v; dy = dy / l * v; h.d = Math.abs(dx) > Math.abs(dy) * .9 ? (dx > 0 ? 'd' : 'g') : dy > 0 ? 'b' : 'h'; let ok = false;
    if (libre(h.x + dx, h.y)) { h.x += dx; ok = Math.abs(dx) > 1e-4; } if (libre(h.x, h.y + dy)) { h.y += dy; ok = ok || Math.abs(dy) > 1e-4; }
    if (ok) { const a = h.m; h.m += dt; if (Math.floor(a / 260) !== Math.floor(h.m / 260)) Son.pas(); } return ok;
  }
  function pasGens(dt) {
    for (const g of gens) { if (g.v) { const dx = g.v[0] - g.x, dy = g.v[1] - g.y, l = Math.hypot(dx, dy), v = .0017 * dt; if (l < v || Math.hypot(h.x - g.x, h.y - g.y) < .7) { g.v = null; g.t = tps + 1200 + Math.random() * 4200; continue; } g.x += dx / l * v; g.y += dy / l * v; g.m += dt; g.d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'd' : 'g') : dy > 0 ? 'b' : 'h'; }
      else if (g.p.r && tps > g.t) { const o = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)], n = 1 + Math.random() * 2; let x = g.x, y = g.y; for (let i = 0; i < n * 4; i++) { const X = x + o[0] / 4, Y = y + o[1] / 4; if (!libre(X, Y) || Math.abs(X - g.p.x - .5) > g.p.r || Math.abs(Y - g.p.y - .5) > g.p.r) break; x = X; y = Y; } if (Math.hypot(x - g.x, y - g.y) > .4) g.v = [x, y]; g.t = tps + 1500; } }
  }
  function lutin(n, x, y, d, m, marche) { const l = NOMS.indexOf(n), f = marche ? [1, 0, 2, 0][Math.floor(m / 150) % 4] : 0, c = { b: 0, h: 3, d: 6, g: 6 }[d] + f, X = Math.round(x * T - 12), Y = Math.round(y * T - 30); cx.save(); cx.globalAlpha = .3; cx.fillStyle = '#180c28'; cx.beginPath(); cx.ellipse(X + 12, Y + 34, 8, 3, 0, 0, 7); cx.fill(); cx.globalAlpha = 1; if (d === 'g') { cx.translate(X + 24, Y); cx.scale(-1, 1); cx.drawImage(img.gens, c * 24, l * 36, 24, 36, 0, 0, 24, 36); } else cx.drawImage(img.gens, c * 24, l * 36, 24, 36, X, Y, 24, 36); cx.restore(); }
  function feux() { for (const [i, [x, y]] of CARTE.feux.entries()) { const f = Math.sin(tps / 90 + i * 2) + Math.sin(tps / 53 + i); for (const [r, a] of [[46, .07], [30, .09], [17, .13]]) { cx.fillStyle = `rgba(255,160,70,${a})`; cx.beginPath(); cx.arc(x, y - 4, r + f, 0, 7); cx.fill(); } const q = Math.round(f / 2); cx.fillStyle = '#d84a1c'; cx.fillRect(x - 4, y - 7, 8, 7); cx.fillRect(x - 3, y - 11 - q, 6, 6); cx.fillStyle = '#f89430'; cx.fillRect(x - 3, y - 7, 6, 6); cx.fillRect(x - 2 + (q > 0), y - 12 - q, 3, 6); cx.fillStyle = '#ffe08a'; cx.fillRect(x - 1, y - 6, 3, 5); } }
  function eau() { cx.fillStyle = 'rgba(200,240,244,.5)'; for (let i = 0; i < 9; i++) { const t = tps / 1400 + i * 1.7, a = Math.sin(t); if (a > 0) cx.fillRect(Math.round((4.2 + (i * 1.37) % 5) * T), Math.round((19 + (i * .83) % 3.6) * T), Math.round(4 + a * 8), 1); } }
  function dessine() {
    const [a, b] = cam(); cx.fillStyle = '#2a1c2c'; cx.fillRect(0, 0, W, H); cx.save(); cx.translate(-a, -b); cx.drawImage(img.sol, 0, 0); eau();
    if (repere && tps - repere.t < 420) { const q = (tps - repere.t) / 420; cx.strokeStyle = `rgba(255,240,200,${1 - q})`; cx.beginPath(); cx.ellipse(repere.x * T, repere.y * T, 3 + q * 9, 2 + q * 5, 0, 0, 7); cx.stroke(); }
    const L = gens.map(g => [g.y, g.p.i, g.x, g.d, g.m, !!g.v]); L.push([h.y, 'nakht', h.x, h.d, h.m, h.va]); L.sort((p, q) => p[0] - q[0]); for (const [y, n, x, d, m, v] of L) lutin(n, x, y, d, m, v);
    cx.drawImage(img.dessus, 0, 0); feux(); portes(); cx.restore();
  }
  function portes() { for (const n of Object.keys(Donnees.LIEUX)) { const c = porteDe(n), y = Math.round(c[1] * T - (n === 'porte' ? 62 : 62) + Math.sin(tps / 320) * 2), x = Math.round(c[0] * T); cx.fillStyle = '#1c1024'; cx.beginPath(); cx.moveTo(x - 7, y - 1); cx.lineTo(x + 7, y - 1); cx.lineTo(x, y + 8); cx.fill(); cx.fillStyle = '#F08A4B'; cx.beginPath(); cx.moveTo(x - 5, y); cx.lineTo(x + 5, y); cx.lineTo(x, y + 6); cx.fill(); } }
  function tic(ms) {
    requestAnimationFrame(tic); const dt = Math.min(50, ms - (last || ms)); last = ms; if (!actif) return; tps += dt; pasGens(dt); h.va = false;
    if (!App.occupe()) {
      let dx = (touches.ArrowRight || 0) - (touches.ArrowLeft || 0), dy = (touches.ArrowDown || 0) - (touches.ArrowUp || 0);
      if (dx || dy) { chemin = null; arrivee = null; h.va = bouge(dx, dy, dt); }
      else if (tenu && tps - tenu.t > 260) { const c = versCase(tenu.x, tenu.y); arrivee = null; if (tenu.libre || Math.hypot(tenu.x - tenu.x0, tenu.y - tenu.y0) > 14 || !chemin) { tenu.libre = 1; chemin = null; if (Math.hypot(c[0] - h.x, c[1] - h.y) > .35) h.va = bouge(c[0] - h.x, c[1] - h.y, dt); } }
      if (chemin) { if (chemin.length) { const [x, y] = chemin[0]; if (Math.hypot(x - h.x, y - h.y) < .0052 * dt + .03) { chemin.shift(); h.va = true; } else { const ox = h.x, oy = h.y; h.va = bouge(x - h.x, y - h.y, dt); if (!h.va || Math.hypot(h.x - ox, h.y - oy) < 1e-4) chemin = []; } }
        if (chemin && !chemin.length) { chemin = null; const q = arrivee; arrivee = null; if (q && q.q && Math.hypot(q.q.x - h.x, q.q.y - h.y) < 2.2) parle(q.q); else if (q && q.n) { const c = porteDe(q.n); if (Math.hypot(c[0] - h.x, c[1] - h.y) < 1.6) App.entre(q.n); } } }
      if (h.va) { Etat.E.pos = [h.x, h.y]; if (!Etat.cond('f:entre') && h.y < 28.4) { chemin = null; tenu = null; h.y = 28.5; App.entre('porte'); } if (touches.ArrowUp && !chemin) for (const [n] of Object.entries(CARTE.portes)) { const c = porteDe(n); if (n !== 'porte' && Math.abs(c[0] - h.x) < .6 && h.y - c[1] < .12 && h.d === 'h') { touches = {}; App.entre(n); } } }
    }
    dessine(); if (bulle) { if (tps - bulle.t > 4200) bulle = null; affBulle(); }
  }
  cv.addEventListener('pointerdown', e => { if (App.occupe()) return; bulle = null; tenu = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: tps }; const c = versCase(e.clientX, e.clientY); va(c[0], c[1]); });
  addEventListener('pointermove', e => { if (tenu) { tenu.x = e.clientX; tenu.y = e.clientY; } }); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { if (tenu && tenu.libre) chemin = null; tenu = null; });
  addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) { touches[e.key] = 1; e.preventDefault(); } }); addEventListener('keyup', e => { delete touches[e.key]; }); addEventListener('resize', () => { taille(); });
  function montre(v) { actif = v; cv.hidden = !v; chemin = null; tenu = null; arrivee = null; touches = {}; if (v) { taille(); [h.x, h.y] = Etat.E.pos; } else { bulle = null; affBulle(); } }
  function pose(x, y, d) { h.x = x; h.y = y; h.d = d || 'b'; Etat.E.pos = [x, y]; }
  requestAnimationFrame(tic);
  return { prepare, montre, pose, porteDe, va, trouve, h, get marche() { return !!chemin; } };
})();
