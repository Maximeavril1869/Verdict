/* Enchaînement : titre, carte, lieux, carnet. */
var App = (function () {
  'use strict';
  const $ = i => document.getElementById(i), V = $('voile'); let passe = false, fileA = [];
  const occupe = () => passe || Dialogue.ouvert || !$('plein').hidden || !$('carnet').hidden || !$('titre').hidden;
  const attends = ms => new Promise(r => setTimeout(r, ms));
  function hud() { const d = Etat.E.lieu !== 'carte'; $('nom').textContent = d ? Donnees.LIEUX[Etat.E.lieu].nom : 'Temple de Ptah · l’aube'; $('sortir').hidden = !d; $('chercher').hidden = !d; }
  async function fondu(f) { passe = true; V.classList.add('noir'); await attends(320); await f(); await attends(90); V.classList.remove('noir'); await attends(200); passe = false; }
  const img = {}; function precharge(n) { return img[n] || (img[n] = new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = `img/l_${n}.webp?v=${APP_VERSION}`; })); }
  async function entre(n) {
    if (passe) return; if (Donnees.FERMES[n]) { Donnees.N._ferme = { d: [['', Donnees.FERMES[n]]], fin: 1 }; return Dialogue.lance('_ferme'); }
    Son.porte(); await fondu(async () => { await precharge(n); Etat.E.lieu = n; Carte.montre(false); Lieu.montre(true); Lieu.ouvre(n); hud(); Etat.sauve(); });
    if (n === 'porte' && !Etat.cond('f:entre')) Lieu.accueille('senou'); else if (n === 'archives' && !Etat.cond('f:vu_pentaour')) Lieu.accueille('pentaour'); else if (Donnees.LIEUX[n].accueil && !Etat.cond('f:vu_' + Donnees.LIEUX[n].accueil)) Lieu.accueille(Donnees.LIEUX[n].accueil);
  }
  async function sort() { if (occupe()) return; const n = Etat.E.lieu; Son.porte(); await fondu(async () => { Etat.E.lieu = 'carte'; const p = Carte.porteDe(n); Lieu.montre(false); Carte.pose(n === 'porte' ? 24 : p[0], n === 'porte' ? 25 : p[1] + .3, 'b'); Carte.montre(true); hud(); Etat.sauve(); }); }
  /* ---- bandeaux ---- */
  let enC = false; async function bandeau() { if (enC) return; enC = true; while (fileA.length) { const [c, t] = fileA.shift(), b = $('bandeau'); b.className = c; b.textContent = t; b.hidden = false; await attends(20); b.classList.add('la'); await attends(c === 'grave' ? 3000 : 1900); b.classList.remove('la'); await attends(260); b.hidden = true; } enC = false; }
  const piece = p => { fileA.push(['', 'Carnet : ' + Donnees.PIECES[p][0]]); Son.trouve(); bandeau(); }, alerte = t => { fileA.push(['grave', t]); Son.alerte(); bandeau(); };
  function apres() { if (Etat.E.lieu !== 'carte') Lieu.zones(); }
  async function commence(neuf) {
    if (neuf) Etat.efface(); $('titre').hidden = true; $('hud').hidden = false; Son.regle(); if (Etat.E.fin) return Verdict.montre();
    if (Etat.E.lieu !== 'carte') { await fondu(async () => { await precharge(Etat.E.lieu); Lieu.montre(true); Lieu.ouvre(Etat.E.lieu); hud(); }); if (!Etat.cond('f:entre')) Lieu.accueille('senou'); return; }
    Carte.montre(true); Carte.pose(...Etat.E.pos, Etat.cond('f:entre') ? 'b' : 'h'); hud(); if (!Etat.cond('f:intro')) { V.classList.add('noir2'); await Dialogue.lance('intro'); Etat.E.f.intro = 1; Etat.sauve(); V.classList.remove('noir2'); fileA.push(['', 'Touche l’endroit où aller, ou garde le doigt posé.']); bandeau(); }
  }
  async function demarre() {
    document.body.insertAdjacentHTML('afterbegin', Figures.DEFS); const r = Etat.reprend() && Etat.cond('f:intro'); $('portrait').innerHTML = Figures.buste('nakht', 'calme', 'fAube'); $('ver').textContent = 'Version ' + APP_VERSION;
    await Carte.prepare(); $('reprendre').hidden = !r; $('nouveau').textContent = r ? 'Recommencer' : 'Commencer'; $('nouveau').className = r ? '' : 'gros'; $('charge').hidden = true; $('menuT').hidden = false; Object.keys(Donnees.LIEUX).forEach((n, i) => setTimeout(() => precharge(n), i * 250)); if (Etat.E.fin && r) $('reprendre').textContent = 'Revoir le verdict';
    let sur = 0; $('nouveau').addEventListener('click', () => { if (r && !sur++) { $('nouveau').textContent = 'Tout effacer ?'; return; } commence(true); }); $('reprendre').addEventListener('click', () => commence(false));
    $('sortir').addEventListener('click', sort); $('chercher').addEventListener('click', () => { if (!occupe()) Lieu.cherche(); }); const vide = () => { fileA = []; $('bandeau').hidden = true; }; $('carnetB').addEventListener('click', vide); $('deducB').addEventListener('click', vide); $('carnetB').addEventListener('click', () => { if (!occupe()) Carnet.ouvre('pieces'); }); $('deducB').addEventListener('click', () => { if (!occupe()) Carnet.ouvre('deduc'); });
    if ('serviceWorker' in navigator) { const avant = navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (avant && !$('titre').hidden) location.reload(); }); navigator.serviceWorker.register('../sw.js').catch(() => {}); } addEventListener('pagehide', () => Etat.sauve());
  }
  return { occupe, entre, sort, piece, alerte, apres, demarre };
})();
App.demarre();
