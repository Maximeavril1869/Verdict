/* L'accusation, une seule fois, et le verdict. */
var Verdict = (function () {
  'use strict';
  const A = Affaire.CAS.accusation, el = document.getElementById('verdict'), i = s => Affaire.ins(s);
  const pret = r => r.coupable && r.mobile && r.methode && A.emplacements.every(e => r.preuves && r.preuves[e.id]);
  function page() {
    const E = Etat.E, r = E.acc, li = (k, L) => { const V = Affaire.visibles(L, E); return V.length ? `<div class="liste">${V.map(o => `<button data-a="${k}" data-v="${o.id}" class="${r[k] === o.id ? 'pris' : ''}">${i(o.label)}</button>`).join('')}</div>` : '<p class="vide">Je n’ai encore rien vu qui le suggère.</p>'; };
    const u = Object.values(r.preuves || {});
    return `<div class="avert">Une seule accusation, sans retour en arrière. Si je me trompe d’homme ou de femme, sa vie est brisée. Si mon récit ne tient pas, le coupable repart libre.</div><h3>Qui ?</h3><div class="accuses">${Affaire.CAS.suspects.map(s => `<button data-a="coupable" data-v="${s.id}" class="${r.coupable === s.id ? 'pris' : ''}">${Figures.buste(s.id, 'calme', 'fLampe')}${s.nom}</button>`).join('')}</div><h3>Pourquoi ?</h3>${li('mobile', A.mobiles)}<h3>Comment ?</h3>${li('methode', A.methodes)}<h3>Les trois preuves</h3><div class="preuves">${A.emplacements.map(e => `<div><label>${i(e.label)}</label><select data-e="${e.id}"><option value="">Choisir une pièce…</option>${E.pieces.map(p => `<option value="${p}"${r.preuves && r.preuves[e.id] === p ? ' selected' : ''}${u.includes(p) && !(r.preuves[e.id] === p) ? ' disabled' : ''}>${Donnees.PIECES[p][0]}</option>`).join('')}</select></div>`).join('')}</div><p style="margin-top:20px"><button class="gros" data-r="accuse"${pret(r) ? '' : ' disabled'}>Porter l’accusation devant le vizir</button></p>`;
  }
  function branche(z, maj) {
    const r = Etat.E.acc, garde = () => { Etat.sauve(); const c = z.querySelector('.corps'), h = c.scrollTop; maj(); z.querySelector('.corps').scrollTop = h; };
    z.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { r[b.dataset.a] = b.dataset.v; Son.touche(); garde(); }));
    z.querySelectorAll('select').forEach(s => s.addEventListener('change', () => { r.preuves = r.preuves || {}; r.preuves[s.dataset.e] = s.value; garde(); }));
    let n = 0; const b = z.querySelector('[data-r=accuse]'); b.addEventListener('click', () => { if (!n++) { b.textContent = `J’accuse ${Affaire.NOMS[r.coupable]}. Touche encore pour confirmer`; Son.alerte(); return; } const E = Etat.E; E.trait = Etat.trait(); E.fin = Affaire.juge(r, E, VCore); Etat.sauve(); Carnet.ferme(); montre(); });
  }
  function montre() {
    const f = Etat.E.fin; el.className = f.issue; el.hidden = false; el.scrollTop = 0; Son.alerte();
    el.innerHTML = `<div class="in"><div class="visage">${Figures.buste(f.qui, f.issue === 'insuffisant' ? 'ferme' : 'triste', 'fNuit')}</div><div><h1>${f.titre}</h1>${f.texte.map(t => `<p>${t}</p>`).join('')}<div class="coda">${f.coda.map(t => `<p>${t}</p>`).join('')}</div><div class="regl"><button class="gros" data-r="zero">Reprendre l’enquête depuis le début</button><button data-r="sortir">Retour à Verdict</button></div></div></div>`;
    let n = 0; const z = el.querySelector('[data-r=zero]'); z.addEventListener('click', () => { if (!n++) { z.textContent = 'Touche encore pour tout effacer'; return; } Etat.efface(); location.reload(); }); el.querySelector('[data-r=sortir]').addEventListener('click', () => { location.href = '../'; });
  }
  return { page, branche, montre, pret };
})();
