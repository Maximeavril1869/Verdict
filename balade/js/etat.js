/* État de la partie, conditions et effets. Logique pure, testable avec Node. */
var Etat = (function () {
  'use strict';
  const CLE = 'verdict-balade:v1';
  const neuf = () => ({ v: 1, lieu: 'carte', pos: [22.5, 39.5], x: {}, pieces: [], vues: {}, f: {}, c: { senou: 0, pentaour: 0, pa: 0, merou: 0, hori: 0, neferet: 0, khay: 0, abi: 0, dedi: 0 }, pat: {}, eclats: null, acc: {}, fin: null, aides: 0, t: { humain: 0, rigueur: 0, dur: 0 }, notes: '', deduc: {}, coffret: null, son: true, aide: 0 });
  let E = neuf();
  function jeton(j) {
    if (j[0] === '!') return !jeton(j.slice(1));
    const k = j.slice(0, 2), r = j.slice(2);
    if (k === 'p:') return E.pieces.includes(r);
    if (k === 'f:') return !!E.f[r];
    if (k === 'c:') { const m = r.match(/^(\w+)([<>])(-?\d+)$/); return m[2] === '>' ? E.c[m[1]] > +m[3] : E.c[m[1]] < +m[3]; }
    throw new Error('condition inconnue : ' + j);
  }
  const cond = s => !s || s.split('&').every(q => q.split('|').some(jeton));
  function effet(s) {
    const k = s.slice(0, 2), r = s.slice(2);
    if (k === 'p:') { if (E.pieces.includes(r)) return null; E.pieces.push(r); return { piece: r }; }
    if (k === 'f:') { E.f[r] = 1; return null; }
    const m = r.match(/^(\w+)([+-]\d+)$/); if (k === 'c:') E.c[m[1]] += +m[2]; else if (k === 't:') E.t[m[1]] += +m[2]; else throw new Error('effet inconnu : ' + s);
    return null;
  }
  const effets = L => (L || []).map(effet).filter(Boolean);
  /* choix visibles : condition remplie et question pas encore posée */
  const choix = L => { let n = 0; return L.filter(c => cond(c.si) && !(c.une && E.f[c.une]) && !((c.montrer || c.obs === 0) && !E.pieces.length) && !(c.suj && ++n > 5)); };
  function deduction(D, a, b) { return a === b ? null : D.find(d => (d.a.includes(a) && d.b.includes(b)) || (d.a.includes(b) && d.b.includes(a))) || null; }
  const coffretOuvert = (K, pos) => pos.every((p, i) => K.signes[p] === K.reponse[K.encoches[i]]);
  function trait() { const L = Object.entries(E.t).sort((x, y) => y[1] - x[1]); return L[0][1] > 0 && L[0][1] > L[1][1] ? L[0][0] : ''; }
  function sauve() { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch (e) { /* stockage indisponible */ } }
  function reprend() { try { const s = JSON.parse(localStorage.getItem(CLE)); if (s && s.v === 1) { const n = neuf(); E = Object.assign(neuf(), s); E.c = Object.assign(n.c, s.c); return true; } } catch (e) { /* rien à reprendre */ } return false; }
  function efface() { const s = E.son; E = neuf(); E.son = s; sauve(); }
  return { get E() { return E; }, set E(v) { E = v; }, neuf, cond, effets, choix, deduction, coffretOuvert, trait, sauve, reprend, efface };
})();
if (typeof module !== 'undefined') module.exports = Etat;
