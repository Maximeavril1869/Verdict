/* Carnet : pièces, déductions, notes libres, Nakht. */
var Carnet = (function () {
  'use strict';
  const el = document.getElementById('carnet'), D = Donnees; let onglet = 'pieces', a = null;
  const h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function ouvre(o) { onglet = o || onglet; a = null; el.hidden = false; dessine(); }
  function ferme() { el.hidden = true; el.innerHTML = ''; Etat.sauve(); App.apres(); }
  function dessine() {
    const E = Etat.E, O = { pieces: 'Pièces', deduc: 'Déductions', notes: 'Notes', accuser: 'Accuser', nakht: 'Nakht' }; let c = '';
    if (onglet === 'pieces') { const L = {}; for (const p of E.pieces) (L[D.PIECES[p][2]] = L[D.PIECES[p][2]] || []).push(p); c = E.pieces.length ? Object.entries(L).map(([l, P]) => `<h3>${l}</h3><div class="fiches">${P.map(p => `<details><summary>${D.PIECES[p][0]}</summary><p>${D.PIECES[p][1]}</p></details>`).join('')}</div>`).join('') : '<p class="vide">Rien encore. Regarde, touche, interroge.</p>'; c += `<h3>Ce que tout scribe sait</h3><div class="fiches">${Affaire.CAS.savoirs.map(s => `<details><summary>${s.titre}</summary><p>${s.texte}</p></details>`).join('')}</div>`; }
    if (onglet === 'deduc') {
      const F = D.DEDUC.filter(d => E.deduc[d.id] !== undefined);
      c = `<p class="aide">${a ? `« ${D.PIECES[a][0]} »… avec quoi ? Touche une deuxième pièce.` : 'Touche deux pièces qui, selon toi, vont ensemble.'}</p>` + (E.pieces.length < 2 ? '<p class="vide">Il me faut au moins deux pièces.</p>' : `<div class="jetons">${E.pieces.map(p => `<button data-p="${p}" class="${p === a ? 'pris' : ''}">${D.PIECES[p][0]}</button>`).join('')}</div>`) + `<div id="rep"></div>` + (F.length ? `<h3>Ce que tu as conclu</h3>${F.map(d => `<div class="concl"><small>${d.q}</small><p>${d.c[E.deduc[d.id]]}</p><button data-d="${d.id}">Revoir</button></div>`).join('')}` : ''); const A = Affaire.CAS.aides; c += `<h3>Si tu cales</h3>${A.slice(0, E.aides).map(t => `<p class="indice">${t}</p>`).join('')}${E.aides < A.length ? `<button data-r="indice">Demander un indice (${E.aides} sur ${A.length})</button>` : ''}`;
    }
    if (onglet === 'accuser') c = Verdict.page();
    if (onglet === 'notes') c = `<textarea placeholder="Tes notes, tes soupçons, tes heures…">${h(E.notes)}</textarea>`;
    if (onglet === 'nakht') { const t = Etat.trait(), T = D.TRAITS[t], m = Math.max(3, ...Object.values(E.t)); c = `<div class="soi"><div class="visage">${Figures.buste('nakht', { humain: 'triste', rigueur: 'calme', dur: 'ferme', '': 'calme' }[t], 'fAube')}</div><div><h3>Nakht${T[0] ? ' · ' + T[0] : ''}</h3><p class="cite">${T[1]}</p>${['humain', 'rigueur', 'dur'].map(k => `<div class="jauge"><span>${D.TRAITS[k][0]}</span><b style="width:${Math.max(0, E.t[k]) / m * 100}%"></b></div>`).join('')}${Object.keys(D.OBS).filter(k => E.f['obs_txt_' + k]).map(k => `<p><small>${D.GENS[k].split(',')[0]}, observé</small><br>${E.f['obs_txt_' + k]}</p>`).join('')}</div></div><h3>Réglages</h3><div class="regl"><button data-r="son">Son : ${E.son ? 'oui' : 'non'}</button><button data-r="zero">Recommencer l’enquête</button><button data-r="sortir">Retour à Verdict</button></div><p class="ver">Verdict ${APP_VERSION}</p>`; }
    el.innerHTML = `<div class="page"><header>${Object.entries(O).map(([k, t]) => `<button data-o="${k}" class="${k === onglet ? 'actif' : ''}">${t}</button>`).join('')}<button class="x" data-r="x" aria-label="Fermer">✕</button></header><div class="corps">${c}</div></div>`; branche();
  }
  function branche() {
    const E = Etat.E, q = (s, f) => el.querySelectorAll(s).forEach(b => b.addEventListener('click', () => f(b)));
    q('[data-o]', b => { onglet = b.dataset.o; a = null; Son.touche(); dessine(); }); q('[data-r=x]', ferme); q('[data-r=son]', () => { E.son = !E.son; Son.regle(); dessine(); }); if (onglet === 'accuser') Verdict.branche(el, dessine); let ind = 0; q('[data-r=indice]', b => { if (!ind++) { b.textContent = 'Sûr ? Touche encore'; return; } E.aides++; Etat.sauve(); dessine(); }); q('[data-r=sortir]', () => { Etat.sauve(); location.href = '../'; });
    let sur = 0; q('[data-r=zero]', b => { if (!sur++) { b.textContent = 'Touche encore pour tout effacer'; b.classList.add('danger'); return; } Etat.efface(); location.reload(); });
    const t = el.querySelector('textarea'); if (t) t.addEventListener('input', () => { E.notes = t.value; Etat.sauve(); });
    q('[data-p]', b => { const p = b.dataset.p; Son.touche(); if (!a) { a = p; dessine(); return; } if (a === p) { a = null; dessine(); return; } const d = Etat.deduction(D.DEDUC, a, p), n = [a, p]; a = null; dessine(); if (d) propose(d); else { el.querySelector('#rep').innerHTML = `<p class="non">${h(D.PIECES[n[0]][0])}, ${h(D.PIECES[n[1]][0]).toLowerCase()} : non. Je force, ça ne tient pas.</p>`; } });
    q('[data-d]', b => propose(D.DEDUC.find(d => d.id === b.dataset.d)));
  }
  function propose(d) { const r = el.querySelector('#rep'); r.innerHTML = `<div class="quest"><p>${d.q} J’en conclus que…</p><div class="choix">${d.c.map((c, i) => `<button data-c="${i}" class="${Etat.E.deduc[d.id] === i ? 'pris' : ''}">${c}</button>`).join('')}</div><small>Personne ne te dira si tu as raison. Tu peux changer d’avis.</small></div>`; r.scrollIntoView({ block: 'nearest' }); r.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { Etat.E.deduc[d.id] = +b.dataset.c; Son.trouve(); Etat.sauve(); dessine(); })); }
  return { ouvre, ferme, get ouvert() { return !el.hidden; } };
})();
