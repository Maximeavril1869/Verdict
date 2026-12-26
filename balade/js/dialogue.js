/* Dialogues, observation d'un visage, coffret à disques. */
var Dialogue = (function () {
  'use strict';
  const el = document.getElementById('dialogue'); let ouvert = false, mil = null, file = [], noeud = null, resolu = null, pret = false, tm = null, texte = '', gensDit = null, ligne = null;
  const N = Donnees.N;
  function lance(n, o) { mil = o && o.milieu !== undefined ? o.milieu : null; ouvert = true; document.body.classList.add('parle'); joue(n); return new Promise(ok => { resolu = ok; }); }
  function ferme() { ouvert = false; mil = null; ligne = null; el.hidden = true; el.innerHTML = ''; document.body.classList.remove('parle'); Etat.sauve(); Lieu.zones && App.apres(); const r = resolu; resolu = null; if (r) r(); }
  function joue(n) { if (!n) return ferme(); let q = N[n]; if (q.si) for (const [c, v] of q.si) if (Etat.cond(c)) return joue(v); noeud = q; file = (q.d || []).slice(); suite(); }
  function gagne(L) { for (const g of L) App.piece(g.piece); }
  function suite() {
    if (file.length) { ligne = file.shift(); return montre(ligne); }
    if (noeud && !noeud.fait) { gagne(Etat.effets(noeud.fx)); if (noeud.alerte) App.alerte(noeud.alerte); }
    if (noeud.choix) return montreChoix(); if (noeud.fin || !noeud.v) return ferme(); joue(noeud.v);
  }
  const ech = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function cadre(qui, h, corps, nom) {
    const pens = qui === '', lampe = Lieu.id === 'archives'; if (qui && qui !== 'nakht') gensDit = [qui, h];
    const vis = qui ? Figures.buste(qui, h, lampe ? 'fLampe' : 'fAube') : ''; el.className = (pens ? 'pensee' : qui === 'nakht' ? 'droite' : 'gauche'); el.hidden = false;
    el.innerHTML = (vis ? `<div class="visage">${vis}</div>` : '') + `<div class="cadre">${nom ? `<div class="nom">${nom}</div>` : ''}${corps}</div>`;
  }
  function montre([q, t, h]) { cadre(q, h, `<div class="txt"></div><div class="suite" aria-hidden="true"></div>`, q ? Donnees.GENS[q] : ''); const z = el.querySelector('.txt'); texte = t; pret = false; let i = 0; clearInterval(tm); z.innerHTML = `<span></span><span class="reste">${ech(t)}</span>`; const [a, b] = z.children; if (q) Son.voix(q); tm = setInterval(() => { i += 2; a.textContent = t.slice(0, i); b.textContent = t.slice(i); if (i >= t.length) finit(); }, 22); }
  function finit() { clearInterval(tm); pret = true; const z = el.querySelector('.txt'); if (z) z.textContent = texte; el.classList.add('pret'); }
  function montreChoix() {
    const L = Etat.choix(noeud.choix), d = ligne; ligne = null; pret = false; clearInterval(tm); const qui = gensDit && (noeud.choix === N.s_hub.choix || noeud.choix === N.p_hub.choix || d && d[0]) ? gensDit : null, deb = d ? `<div class="txt rappel">${ech(d[1])}</div>` : '';
    cadre(qui && Lieu.id && !(d && d[0] === '' && !qui) && mil !== null ? qui[0] : '', qui ? qui[1] : '', deb + `<div class="choix${L.length > 4 ? ' dense' : ''}">${L.map((c, i) => `<button data-i="${i}">${ech(c.t)}${c.ton ? `<i>${c.ton}</i>` : ''}</button>`).join('')}</div>`, qui && mil !== null ? Donnees.GENS[qui[0]] : ''); el.classList.add('attend');
    el.querySelectorAll('button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); choisit(L[+b.dataset.i]); }));
  }
  async function choisit(c) { Son.touche(); if (c.obs) { el.hidden = true; const r = await Observation.ouvre(c.obs); if (r) Etat.E.f[c.une] = 1; ligne = null; return joue(c.v); } if (c.une) Etat.E.f[c.une] = 1; gagne(Etat.effets(c.fx)); Etat.sauve(); joue(c.v); }
  el.addEventListener('click', () => { if (el.classList.contains('attend')) return; if (!pret) finit(); else { Son.touche(); suite(); } });
  addEventListener('keydown', e => { if (ouvert && !el.hidden && (e.key === ' ' || e.key === 'Enter') && !el.classList.contains('attend')) { e.preventDefault(); el.click(); } });
  return { lance, milieu: () => mil, get ouvert() { return ouvert; }, vite: () => { if (!pret) finit(); } };
})();
var Observation = (function () {
  'use strict';
  const el = document.getElementById('plein');
  function ouvre(id) {
    return new Promise(ok => {
      const O = Donnees.OBS[id], vus = []; el.hidden = false; el.className = 'obs';
      el.innerHTML = `<div class="loupe">${Figures.buste(id, O.humeur, O.fond)}</div><div class="cote"><h2>Observer</h2><p class="aide">Touche ce qui te frappe sur ce visage. Tu n’auras pas deux fois cette occasion.</p><ul></ul><div class="pied"><button class="gros" data-r="conclure" disabled>Conclure</button><button data-r="non">Détourner les yeux</button></div></div>`;
      const sv = el.querySelector('svg'), ul = el.querySelector('ul'), bc = el.querySelector('[data-r=conclure]');
      sv.addEventListener('click', e => { const p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(sv.getScreenCTM().inverse()); let m = null, md = 1e9; for (const [k, [x, y, r]] of Object.entries(O.details)) { const d = Math.hypot(q.x - x, q.y - y); if (d < r + 8 && d < md) { m = k; md = d; } } const nx = (t, c, r) => { const o = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); o.setAttribute('cx', t[0]); o.setAttribute('cy', t[1]); o.setAttribute('r', r); o.setAttribute('class', c); sv.appendChild(o); return o; };
        if (!m) { const o = nx([q.x, q.y], 'rate', 16); setTimeout(() => o.remove(), 500); return; } if (vus.includes(m)) return; vus.push(m); Son.trouve(); nx(O.details[m], 'cercle', O.details[m][2]); const li = document.createElement('li'); li.textContent = O.details[m][3]; ul.appendChild(li); if (vus.length >= O.min) bc.disabled = false; });
      const fin = r => { el.hidden = true; el.innerHTML = ''; ok(r); };
      el.querySelector('[data-r=non]').addEventListener('click', () => fin(vus.length > 0));
      bc.addEventListener('click', () => { const c = el.querySelector('.cote'); c.querySelector('.pied').remove(); c.querySelector('.aide').textContent = O.question; c.insertAdjacentHTML('beforeend', `<div class="choix">${O.conclusions.map((k, i) => `<button data-i="${i}">${k[1]}</button>`).join('')}</div>`); c.querySelectorAll('.choix button').forEach(b => b.addEventListener('click', () => { const k = O.conclusions[+b.dataset.i]; Etat.effets([k[0], 't:rigueur+1']); Etat.E.f['obs_txt_' + id] = k[1]; fin(true); })); });
    });
  }
  return { ouvre };
})();
var Coffret = (function () {
  'use strict';
  const el = document.getElementById('plein'), K = Donnees.COFFRET, st = 'fill="none" stroke="#2a1420" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
  const SIGNE = {
    soleil: `<circle r="15" ${st}/><circle r="3.4" fill="#2a1420"/><path d="M-24 6 C-20 14 -14 18 -8 19" ${st}/>`, oeil: `<path d="M-20 -2 C-10 -14 10 -14 20 -2 C10 7 -10 7 -20 -2Z M-20 -12 C-8 -22 10 -22 22 -10 M-2 6 L-6 19 M8 5 C10 14 18 18 22 13" ${st}/><circle cy="-3" r="5" fill="#2a1420"/>`,
    lotus: `<path d="M0 20 L0 2 M0 2 C-6 -6 -5 -14 0 -20 C5 -14 6 -6 0 2 C-12 0 -18 -8 -18 -16 C-10 -14 -4 -8 0 2 C12 0 18 -8 18 -16 C10 -14 4 -8 0 2" ${st}/>`, epi: `<path d="M0 22 L0 -20 M0 -14 l-9 -7 M0 -14 l9 -7 M0 -4 l-10 -7 M0 -4 l10 -7 M0 6 l-10 -7 M0 6 l10 -7" ${st}/>`,
    ibis: `<path d="M-14 -20 C-24 -18 -26 -8 -26 -2 M-14 -20 C-6 -22 -4 -12 -8 -6 C-12 2 -2 6 8 4 C18 2 22 -4 24 -8 C22 6 12 14 0 12 C-10 10 -14 4 -12 -4 M2 12 L0 24 M10 10 L12 24 M-4 24 L2 24 M8 24 L16 24" ${st}/><circle cx="-13" cy="-15" r="1.8" fill="#2a1420"/>`,
    chacal: `<path d="M-24 10 L18 10 C20 0 10 -4 0 -3 L-10 -6 L-12 -20 L-17 -12 L-28 -8 L-26 -4 L-16 -3 L-14 10 M18 10 C24 12 24 20 18 22 M-24 10 L-24 14 L20 14" ${st}/>`
  };
  function ouvre() {
    const E = Etat.E; if (!E.coffret) E.coffret = K.depart.slice(); el.hidden = false; el.className = 'cof';
    el.innerHTML = `<svg viewBox="0 0 900 470" class="boite"><defs><linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8683e"/><stop offset="1" stop-color="#5a3030"/></linearGradient><linearGradient id="cc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe6b0"/><stop offset="1" stop-color="#c8925a"/></linearGradient><radialGradient id="cl" cx=".7" cy=".1" r=".9"><stop offset="0" stop-color="#ffc070" stop-opacity=".45"/><stop offset="1" stop-color="#ffc070" stop-opacity="0"/></radialGradient></defs><path d="M20 90 L880 90 L850 450 L50 450Z" fill="url(#cb)" stroke="#0e0918" stroke-width="5"/><g class="couvercle"><path d="M10 40 L890 40 L882 110 L18 110Z" fill="#8a4c34" stroke="#0e0918" stroke-width="5"/><path d="M40 62 H860 M40 88 H860" stroke="#d9a94e" stroke-width="5"/>${[...Array(28)].map((_, i) => `<rect x="${48 + i * 29.2}" y="68" width="17" height="14" fill="${['#2f8f94', '#b5443a', '#e0b24a'][i % 3]}"/>`).join('')}</g><path d="M44 134 H856 M50 432 H850" stroke="#d9a94e" stroke-width="6"/><g opacity=".3" stroke="#1a0c18" stroke-width="3" fill="none"><path d="M36 200 C200 190 300 214 480 200 S760 190 862 204 M44 330 C220 320 380 346 520 330 S740 322 852 336"/></g>${K.encoches.map((n, i) => `<g class="disque" data-i="${i}" transform="translate(${145 + i * 203} 284)" role="button"><circle r="92" fill="#3a1c22"/><circle r="84" fill="#c8925a" stroke="#0e0918" stroke-width="5"/><g class="roue">${K.signes.map((s, k) => `<g transform="rotate(${k * 60}) translate(0 -56) scale(.5)" opacity=".5">${SIGNE[s]}</g>`).join('')}</g><circle r="40" fill="url(#cc)" stroke="#0e0918" stroke-width="4"/><g class="signe"></g>${[...Array(n)].map((_, k) => `<path d="M${(k - (n - 1) / 2) * 15 - 4} 100 l8 0 l0 18 l-8 0Z" fill="#ffdc90" stroke="#0e0918" stroke-width="2"/>`).join('')}</g>`).join('')}<rect width="900" height="470" fill="url(#cl)" pointer-events="none"/></svg><p class="aide">Touche un disque pour le faire tourner.</p><div class="pied"><button data-r="ouvrir" class="gros">Essayer d’ouvrir</button><button data-r="aide">Réfléchir</button><button data-r="non">Laisser</button></div>`;
    const maj = () => el.querySelectorAll('.disque').forEach((d, i) => { d.querySelector('.signe').innerHTML = `<g transform="scale(1.15)">${SIGNE[K.signes[E.coffret[i]]]}</g>`; const r = d.querySelector('.roue'), t = d.tours || (d.tours = E.coffret[i]); r.style.transform = `rotate(${-60 * t}deg)`; }); maj();
    const p = el.querySelector('.aide'), fin = () => { el.hidden = true; el.innerHTML = ''; Etat.sauve(); };
    el.querySelectorAll('.disque').forEach((d, i) => d.addEventListener('click', () => { E.coffret[i] = (E.coffret[i] + 1) % 6; d.tours = (d.tours || 0) + 1; Son.disque(); maj(); }));
    el.querySelector('[data-r=non]').addEventListener('click', () => { fin(); App.apres(); });
    el.querySelector('[data-r=aide]').addEventListener('click', () => { p.textContent = Etat.cond('p:memento') ? K.aide[Math.min(1, E.aide++)] : 'Six signes, quatre disques. Au hasard, j’y serais encore à la prochaine crue. Ipy a bien dû noter quelque chose.'; });
    el.querySelector('[data-r=ouvrir]').addEventListener('click', () => { if (Etat.coffretOuvert(K, E.coffret)) { Son.ouvre(); el.classList.add('ouvert'); setTimeout(() => { fin(); Dialogue.lance('e_coffret_ok'); }, 900); } else { Son.rate(); el.classList.remove('non'); void el.offsetWidth; el.classList.add('non'); p.textContent = 'Le couvercle ne bouge pas.'; } });
  }
  return { ouvre, SIGNE };
})();
