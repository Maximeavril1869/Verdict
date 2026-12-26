/* Personnages dessinés en vecteurs : silhouettes de profil (lieux) et bustes de face (dialogues). */
var Figures = (function () {
  'use strict';
  const T = 'stroke="#0e0918" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gLin" x1="0" x2="1"><stop offset="0" stop-color="#5a5670"/><stop offset=".6" stop-color="#b9a9a4"/><stop offset="1" stop-color="#ffe0b0"/></linearGradient>
<linearGradient id="gUse" x1="0" x2="1"><stop offset="0" stop-color="#4a4560"/><stop offset=".6" stop-color="#96887e"/><stop offset="1" stop-color="#e8cc9c"/></linearGradient>
<linearGradient id="gCape" x1="0" x2="1"><stop offset="0" stop-color="#1a2338"/><stop offset=".7" stop-color="#33496a"/><stop offset="1" stop-color="#6f88a4"/></linearGradient>
<linearGradient id="gPeau" x1="0" x2="1"><stop offset="0" stop-color="#4a2834"/><stop offset=".6" stop-color="#a0644a"/><stop offset="1" stop-color="#f4b480"/></linearGradient>
<linearGradient id="gBrun" x1="0" x2="1"><stop offset="0" stop-color="#3a1e2c"/><stop offset=".6" stop-color="#7c4638"/><stop offset="1" stop-color="#eda06a"/></linearGradient>
<linearGradient id="bPeau" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#5a3038"/><stop offset=".42" stop-color="#a0644a"/><stop offset=".8" stop-color="#cf8a60"/><stop offset="1" stop-color="#ffc890"/></linearGradient>
<linearGradient id="bBrun" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#40222e"/><stop offset=".42" stop-color="#7c4a3a"/><stop offset=".8" stop-color="#b06c4a"/><stop offset="1" stop-color="#f4b078"/></linearGradient>
<linearGradient id="bLin" x1="0" x2="1"><stop offset="0" stop-color="#5a5670"/><stop offset=".5" stop-color="#b0a29c"/><stop offset="1" stop-color="#fff0cc"/></linearGradient>
<linearGradient id="bUse" x1="0" x2="1"><stop offset="0" stop-color="#4a4560"/><stop offset=".5" stop-color="#8e8078"/><stop offset="1" stop-color="#e4c898"/></linearGradient>
<linearGradient id="bCape" x1="0" x2="1"><stop offset="0" stop-color="#141c30"/><stop offset=".6" stop-color="#33496a"/><stop offset="1" stop-color="#7c96b0"/></linearGradient>
<linearGradient id="fAube" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2448"/><stop offset=".55" stop-color="#8a4660"/><stop offset="1" stop-color="#e88e58"/></linearGradient>
<linearGradient id="fLampe" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c1630"/><stop offset=".6" stop-color="#4c3450"/><stop offset="1" stop-color="#b87048"/></linearGradient>
</defs></svg>`;
  const P = (d, f, x) => `<path d="${d}" fill="${f}" ${x === undefined ? T : x}/>`;
  const L = (d, c, w, x) => `<path d="${d}" fill="none" stroke="${c || '#0e0918'}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round" ${x || ''}/>`;
  const G = (n, s) => `<g class="${n}">${s}</g>`;
  const jambe = (peau, x) => P(`M${x - 11} -104 L${x - 9} -14 L${x - 12} -2 L${x + 24} -1 C${x + 22} -10 ${x + 12} -13 ${x + 9} -18 L${x + 12} -104Z`, peau) + L(`M${x - 11} -4 L${x + 23} -3 M${x + 2} -15 L${x + 12} -5`, '#6a3c2c', 4);
  /* ---- profils tournés vers la droite ; pieds en y = 0 ---- */
  const profils = {
    nakht() {
      const pe = 'url(#gPeau)';
      return G('jAr', jambe(pe, -8)) + G('jAv', jambe(pe, 6)) +
        G('corps', P('M-30 -214 C-40 -146 -38 -84 -40 -46 L34 -42 C38 -96 34 -156 26 -214Z', 'url(#gUse)') + L('M-16 -146 L-20 -50 M2 -148 L2 -48 M17 -146 L24 -48', '#2c2840', 2) +
          P('M-32 -160 L30 -160 L31 -149 L-34 -149Z', '#6a3f2c') + P('M4 -156 L22 -158 L27 -108 L10 -106Z', '#8a5438') + L('M10 -146 L19 -147 M11 -138 L20 -139', '#e0b24a', 2.4) + `<circle cx="13" cy="-120" r="3.4" fill="#b5443a"/><circle cx="20" cy="-121" r="3.4" fill="#0e0918"/>` +
          G('cape', P('M-20 -234 C-50 -226 -56 -190 -58 -146 C-60 -96 -66 -66 -70 -34 L-32 -38 C-34 -100 -30 -152 -20 -196 L25 -220 L14 -237Z', 'url(#gCape)') + L('M-45 -190 C-50 -130 -54 -84 -56 -40 M-34 -196 C-42 -136 -44 -90 -44 -42', '#0c1426', 2.4)) +
          G('bras', P('M10 -212 C26 -206 30 -184 30 -170 L34 -138 C36 -128 26 -124 22 -132 L10 -168 C4 -184 2 -200 6 -210Z', pe) + P('M8 -214 C26 -212 32 -194 32 -178 L8 -174 C2 -190 0 -204 8 -214Z', 'url(#gUse)')) +
          P('M-10 -248 L-10 -222 C0 -214 12 -216 18 -224 L14 -248Z', pe) + P('M-24 -230 C-8 -214 14 -212 28 -226 L30 -214 C14 -200 -8 -200 -26 -216Z', 'url(#gCape)')) +
        G('tete', P('M-16 -284 C-14 -306 24 -306 27 -284 L28 -275 L35 -262 L29 -258 L30 -252 L27 -248 L27 -238 C22 -229 6 -230 -2 -240 L-14 -256Z', pe) +
          P('M27 -282 C24 -310 -18 -314 -26 -286 C-28 -268 -24 -254 -17 -246 C-13 -252 -9 -258 -8 -268 C2 -272 6 -286 27 -282Z', '#17121f') + L('M-16 -292 C-8 -300 6 -302 14 -298', '#5a5468', 2.4) +
          P('M-9 -256 C-6 -242 4 -240 14 -243 L27 -246 L27 -237 C20 -228 6 -230 -2 -239Z', '#2c2230', 'opacity=".5"') + `<ellipse cx="-5" cy="-262" rx="4.6" ry="7" fill="#8a5240" stroke="#0e0918" stroke-width="2"/>` + L('M15 -272 L25 -273', '#120a14', 3.4) + L('M12 -280 L26 -279', '#120a14', 3.4) + L('M16 -266 L22 -266', '#5a3038', 1.6) + L('M20 -249 L28 -250', '#4a1c28', 2.4) + L('M28 -284 L28 -274 L35 -262', '#ffd8a0', 2.2));
    },
    senou() {
      const pe = 'url(#gBrun)';
      return P('M-20 -84 L-22 -8 L-24 0 L8 0 L2 -10 L0 -84Z', pe) + P('M2 -84 L12 -10 L12 0 L42 0 L34 -10 L28 -20 L26 -84Z', pe) + G('corps',
        P('M-28 -148 C-36 -110 -34 -90 -38 -68 L38 -66 C36 -100 32 -124 26 -148Z', 'url(#gLin)') + L('M-14 -138 L-20 -72 M2 -138 L4 -70 M14 -138 L22 -70', '#3c3650', 2) + P('M-28 -218 C-38 -190 -34 -160 -30 -144 L28 -144 C32 -168 32 -196 22 -216Z', pe) + P('M-32 -156 L30 -156 L30 -143 L-32 -143Z', '#8a3a34') + P('M-26 -218 L-10 -222 L30 -160 L20 -152Z', '#6a342c') + L('M2 -196 C12 -192 20 -192 27 -196 M8 -178 L10 -160', '#3a1a24', 2) +
        L('M58 -262 L66 0', '#160c18', 10) + L('M59 -260 L67 -2', '#a8683c', 4) + P('M-6 -212 C12 -214 20 -196 24 -178 L60 -168 L66 -156 L56 -150 L14 -158 C4 -174 -4 -192 -10 -200Z', pe) + P('M-8 -240 L-12 -216 C0 -206 14 -208 20 -216 L18 -238Z', pe)) +
        G('tete', P('M-10 -276 C-8 -300 30 -300 34 -278 L34 -268 L43 -254 L36 -251 L37 -244 L33 -240 L33 -230 C27 -222 12 -224 4 -232 L-8 -246Z', pe) + P('M34 -284 C28 -308 -12 -306 -16 -280 C-18 -262 -14 -250 -8 -242 C-2 -250 4 -256 4 -268 C12 -276 24 -278 34 -284Z', '#b9b0ba') + P('M10 -246 C16 -238 24 -238 33 -240 L33 -229 C26 -220 12 -222 5 -231Z', '#a79ea8', T + ' opacity=".85"') +
        `<ellipse cx="3" cy="-262" rx="5" ry="8" fill="#7c4638" stroke="#0e0918" stroke-width="2"/>` + L('M21 -267 L31 -268', '#120a14', 3.6) + L('M18 -276 L33 -273', '#e0d8dc', 4) + L('M22 -260 L29 -259 M24 -252 C22 -248 22 -244 24 -242', '#4a2430', 1.8) + L('M34 -282 L34 -268 L43 -254', '#ffd8a0', 2.2));
    },
    pentaour() {
      const pe = 'url(#gPeau)';
      return P('M-16 -34 L-18 -8 L-20 0 L12 0 L4 -10 L2 -34Z', pe) + P('M8 -34 L10 -8 L10 0 L38 0 L30 -10 L24 -34Z', pe) + G('corps',
        P('M-26 -222 C-36 -150 -40 -84 -42 -26 L42 -22 C40 -90 34 -160 24 -222Z', 'url(#gLin)') + L('M-20 -150 L-30 -32 M-8 -150 L-14 -30 M6 -150 L6 -28 M17 -150 L26 -28', '#4a4460', 1.8) + P('M-30 -166 L28 -166 L29 -153 L-32 -153Z', '#d9a94e') + P('M-6 -153 L8 -153 L14 -78 L-6 -76Z', '#2f7a84') + P('M-26 -224 C-8 -200 14 -200 25 -222 L30 -208 C14 -184 -12 -184 -32 -208Z', '#2f8f94') + L('M-29 -212 C-10 -190 14 -190 28 -210 M-28 -218 C-10 -197 13 -197 27 -216', '#e0b24a', 2.6) +
        P('M2 -206 C20 -204 24 -184 22 -168 L44 -164 C52 -162 52 -152 44 -150 L8 -152 C-2 -166 -4 -190 2 -206Z', pe) + P('M-2 -212 C20 -212 28 -192 24 -174 L-2 -172Z', 'url(#gLin)') + P('M-8 -244 L-10 -222 C0 -212 12 -214 18 -222 L14 -244Z', pe)) +
        G('tete', P('M-12 -282 C-12 -304 24 -304 27 -284 L28 -274 L35 -261 L29 -258 L30 -252 L27 -249 L27 -240 C22 -233 8 -234 0 -242 L-10 -256Z', pe) + P('M18 -234 L27 -237 L24 -218 L15 -222Z', '#17111f') + P('M28 -288 C22 -314 -24 -316 -32 -288 C-36 -264 -34 -242 -36 -224 L-4 -220 C0 -236 -2 -252 2 -264 C6 -276 16 -284 28 -288Z', '#120d1c') + L('M-24 -286 C-28 -262 -26 -242 -28 -226 M-14 -290 C-18 -264 -14 -242 -18 -224', '#3c4260', 2) + P('M-33 -286 C-20 -294 10 -293 28 -290 L28 -284 C10 -287 -16 -287 -34 -279Z', '#e0b24a') +
        L('M14 -272 L25 -273 M13 -271 L5 -268', '#120a14', 3.2) + L('M14 -280 L26 -278', '#120a14', 2.8) + L('M20 -250 L28 -250', '#5a2028', 2.4) + L('M28 -288 L28 -274 L35 -261', '#ffd8a0', 2.2));
    }
  };
  /* ---- bustes de face, cadre 400 x 440 ; h : humeur ---- */
  const HUMEUR = { calme: [0, 0, 0], ferme: [9, -5, 5], inquiet: [-9, 4, -3], triste: [-7, 7, 4], ironie: [4, 2, -6] };
  const VISAGE = 'M126 150 C124 72 276 72 274 150 L273 206 C270 246 246 282 200 290 C154 282 130 246 127 206Z';
  function yeux(o, m) {
    let s = '';
    for (const k of [-1, 1]) {
      const X = 200 + k * 37, lid = Math.max(0, m[1]), bi = k * m[0];
      s += P(`M${X - 21} 181 C${X - 12} ${168 + lid} ${X + 12} ${168 + lid} ${X + 21} 181 C${X + 11} 191 ${X - 11} 191 ${X - 21} 181Z`, k < 0 ? '#c4b8b0' : '#f6ecdc', 'stroke="#0e0918" stroke-width="2"');
      s += `<g class="iris"><circle cx="${X}" cy="${180 + lid * .3}" r="8.6" fill="${o.iris || '#4a2a20'}"/><circle cx="${X}" cy="${180 + lid * .3}" r="4" fill="#0a0610"/><circle cx="${X + 3}" cy="${176.5 + lid * .3}" r="2.2" fill="#fff"/></g>`;
      if (o.rouge) s += L(`M${X + k * 19} 181 l${-k * 7} -1 M${X + k * 17} 184 l${-k * 7} 1 M${X - k * 18} 181 l${k * 6} 1`, '#c8483c', 1.3);
      s += L(`M${X - 22} 181 C${X - 12} ${167 + lid} ${X + 12} ${167 + lid} ${X + 22} 181`, '#120a14', o.khol ? 5 : 3.6) + (o.khol ? L(`M${X + k * 21} 181 L${X + k * 36} 184`, '#120a14', 4) + L(`M${X - 18} 186 C${X - 8} 192 ${X + 8} 192 ${X + 20} 183`, '#120a14', 2.4) : L(`M${X - 15} 195 C${X - 6} 200 ${X + 8} 200 ${X + 16} 194`, '#3a1a24', 1.8, 'opacity=".7"'));
      s += `<path class="paup" d="M${X - 23} 182 C${X - 12} 164 ${X + 12} 164 ${X + 23} 182 C${X + 11} 193 ${X - 11} 193 ${X - 23} 182Z" fill="${o.paup}" stroke="#120a14" stroke-width="2"/>`;
      const y1 = 153 + bi * k * -.2, inn = m[0] * .9; s += L(`M${X - k * 21} ${y1 + inn} C${X - k * 6} ${146 + inn * .3} ${X + k * 12} ${147} ${X + k * 25} ${156 - inn * .35}`, o.sourcil, o.sep || 6.5);
    }
    return s;
  }
  function visage(o, h) {
    const m = HUMEUR[h] || HUMEUR.calme, pe = o.peau;
    let s = P('M164 262 L160 330 C176 348 224 348 240 330 L236 262Z', pe) + P('M162 284 C184 306 216 306 238 284 L236 304 C214 322 186 322 162 304Z', '#1a0e20', 'opacity=".38"');
    for (const k of [-1, 1]) s += P(`M${200 + k * 72} 172 C${200 + k * 90} 162 ${200 + k * 92} 196 ${200 + k * 82} 212 C${200 + k * 78} 218 ${200 + k * 72} 214 ${200 + k * 71} 206Z`, k < 0 ? o.sombre : o.clair);
    s += P(VISAGE, pe) + P('M126 150 C124 100 150 88 176 88 C146 130 150 230 200 290 C154 282 130 246 127 206Z', '#1a0e28', 'opacity=".30"');
    s += L('M272 128 C276 160 274 190 272 208 C268 240 250 268 226 281', '#ffdca4', 3.4, 'opacity=".75"');
    s += L('M206 160 C212 186 214 200 219 212 C222 221 212 227 200 226 C192 226 184 225 182 219', '#2a1220', 2.6) + P('M200 158 C196 186 188 204 182 217 C188 226 196 226 201 226Z', '#1a0e28', 'opacity=".24"') + L('M190 224 l5 1 M206 225 l5 -1', '#1a0a14', 3);
    s += o.rides ? L('M150 122 C176 114 224 114 250 122 M158 108 C182 101 218 101 242 108', '#2a1220', 2, 'opacity=".55"') + L('M170 218 C160 232 158 244 163 256 M230 218 C240 232 242 244 237 256', '#2a1220', 2.4, 'opacity=".65"') + L('M136 180 l-6 -4 M136 187 l-7 1 M264 180 l6 -4 M264 187 l7 1', '#2a1220', 1.8, 'opacity=".6"') : L('M172 222 C164 232 163 242 166 250 M228 222 C236 232 237 242 234 250', '#2a1220', 1.8, 'opacity=".4"');
    s += yeux(o, m);
    const b = m[2]; s += P(`M176 ${249 + b * .6} C188 ${243} 194 ${244} 200 247 C206 ${244} 212 ${243} 224 ${249 - (h === 'ironie' ? 7 : -b * .6)} C214 ${258} 186 ${258} 176 ${249 + b * .6}Z`, o.levre, 'stroke="none"') + L(`M174 ${249 + b * .7} C188 ${248 - b * .3} 212 ${248 - b * .3} 226 ${249 + (h === 'ironie' ? -7 : b * .7)}`, '#2a0c18', 2.8) + L('M190 266 C196 268 204 268 210 266', '#2a1220', 1.8, 'opacity=".5"');
    if (o.bouc) s += P('M184 268 C190 264 210 264 216 268 C218 284 212 304 200 308 C188 304 182 284 184 268Z', '#17111f') + L('M194 276 l1 20 M204 276 l-1 22', '#46486a', 2);
    return s;
  }
  const bustes = {
    senou(h) {
      return P('M20 440 C24 366 78 338 160 322 C184 340 216 340 240 322 C322 338 376 366 380 440Z', 'url(#bBrun)') + L('M112 396 C150 410 176 408 194 396 M288 396 C250 410 224 408 206 396 M200 372 L200 440', '#2a1220', 2.6, 'opacity=".55"') + P('M66 356 L112 336 L322 440 L250 440Z', '#6a342c') + L('M92 352 L280 440', '#c07850', 2.4) + G('d-tache', P('M168 392 C176 382 196 388 200 398 C204 410 188 418 176 412 C166 408 162 400 168 392Z', '#e0c070', 'opacity=".5"')) +
        visage({ peau: 'url(#bBrun)', sombre: '#4a2830', clair: '#d08a5c', sourcil: '#d8d0d4', sep: 9, levre: '#8a4a40', rides: 1, rouge: 1, paup: '#7c4a3a' }, h) +
        G('d-cicatrice', L('M246 128 C250 140 252 150 251 164', '#e8b088', 3.4) + L('M249 128 C253 140 255 150 254 164', '#3a1822', 1.6)) + G('d-joue', L('M138 212 L160 226 M136 222 L156 236 M142 206 L166 220 M160 210 L144 232 M168 214 L150 240', '#3a1420', 2, 'opacity=".62"')) +
        P('M130 236 C134 268 160 294 200 300 C240 294 266 268 270 236 C258 256 240 262 228 262 C214 268 186 268 172 262 C160 262 142 256 130 236Z', '#b8aeb8', T + ' opacity=".82"') + L('M152 270 l4 12 M172 276 l3 14 M200 278 l0 14 M226 276 l-3 14 M248 268 l-5 13', '#6a6070', 2) +
        P('M118 168 C104 96 140 58 200 56 C260 58 296 96 282 168 C278 150 274 138 264 124 C240 112 226 118 200 112 C174 118 160 112 136 124 C126 138 122 150 118 168Z', '#c4bac4') + L('M146 104 C156 84 176 72 196 70 M214 70 C236 74 252 86 260 104 M128 134 C130 120 134 110 140 102', '#ece4ea', 3) + L('M170 108 C176 96 186 90 194 88 M232 108 C226 98 218 92 210 90', '#7a7080', 2) + G('d-paille', L('M150 82 L176 62 M164 90 L172 58', '#e8c060', 3.4) + L('M228 74 L252 66', '#e8c060', 3));
    },
    pentaour(h) {
      return P('M116 160 C98 60 302 60 284 160 L292 330 C270 344 250 340 244 330 L156 330 C150 340 130 344 108 330Z', '#120d1c') + P('M34 440 C40 374 88 344 160 326 C184 344 216 344 240 326 C312 344 360 374 366 440Z', 'url(#bLin)') + L('M84 382 L70 440 M112 372 L104 440 M288 372 L296 440 M316 382 L330 440', '#5a5468', 2) + P('M96 356 C130 330 150 326 162 322 C184 342 216 342 238 322 C250 326 270 330 304 356 C270 410 130 410 96 356Z', '#2f8f94') + L('M106 362 C140 404 260 404 294 362', '#e0b24a', 7) + L('M122 348 C156 382 244 382 278 348', '#b5443a', 7) + L('M140 338 C168 364 232 364 260 338', '#e0b24a', 5) +
        visage({ peau: 'url(#bPeau)', sombre: '#5a3038', clair: '#e09c6c', sourcil: '#17101c', sep: 5.5, levre: '#9a5044', khol: 1, bouc: 1, paup: '#a0644a' }, h) + G('d-sueur', `<path d="M240 118 q5 9 0 13 q-5 -4 0 -13 M160 106 q5 9 0 13 q-5 -4 0 -13 M252 210 q5 9 0 13 q-5 -4 0 -13" fill="#e8f4ff" stroke="#5a7a94" stroke-width="1.4"/>`) + G('d-khol', L('M150 196 C148 206 150 216 154 226 M242 196 C244 204 243 212 240 220', '#1a101c', 3.4, 'opacity=".55"')) +
        P('M112 330 C100 260 104 190 116 140 C130 62 270 62 284 140 C296 190 300 260 288 330 C272 336 262 332 258 324 C268 260 272 190 262 140 C240 126 160 126 138 140 C128 190 132 260 142 324 C138 332 128 336 112 330Z', '#17111f') + L('M118 310 C112 250 114 190 124 148 M128 316 C120 250 122 190 131 146 M272 316 C280 250 278 190 269 146 M282 310 C288 250 286 190 276 148 M150 98 C174 84 226 84 250 98', '#46486a', 2.6) + P('M120 132 C160 112 240 112 280 132 L279 144 C240 124 160 124 121 144Z', '#e0b24a') + `<circle cx="200" cy="124" r="8" fill="#b5443a" stroke="#0e0918" stroke-width="2.4"/>` + G('d-bague', '');
    },
    nakht(h) {
      return P('M30 440 C36 372 86 342 160 326 C184 344 216 344 240 326 C314 342 364 372 370 440Z', 'url(#bUse)') + P('M160 326 C176 380 190 400 200 410 C210 400 224 380 240 326 L232 336 C214 348 186 348 168 336Z', 'url(#bPeau)') + L('M160 326 C176 380 190 400 200 410 C210 400 224 380 240 326', '#0e0918', 3) + P('M10 440 C14 366 70 336 146 322 C132 350 132 400 146 440Z', 'url(#bCape)') + P('M390 440 C386 366 330 336 254 322 C268 350 268 400 254 440Z', 'url(#bCape)') + L('M60 372 C52 396 50 420 50 440 M100 350 C92 380 92 412 98 440 M340 372 C348 396 350 420 350 440 M300 350 C308 380 308 412 302 440', '#0c1426', 2.4) +
        visage({ peau: 'url(#bPeau)', sombre: '#5a3038', clair: '#e09c6c', sourcil: '#17101c', sep: 7.5, levre: '#8a4a42', iris: '#5a4a34', paup: '#a0644a' }, h) +
        P('M128 214 C134 262 160 286 200 292 C240 286 266 262 272 214 C262 236 246 240 232 240 C216 234 184 234 168 240 C154 240 138 236 128 214Z M178 250 C190 262 210 262 222 250 C214 246 186 246 178 250Z', '#1c1422', 'fill-rule="evenodd" opacity=".42"') + L('M146 200 C156 206 162 206 168 203 M254 200 C244 206 238 206 232 203', '#3a1a24', 2.2, 'opacity=".6"') +
        P('M120 172 C108 88 146 58 204 58 C262 60 292 92 280 172 C276 154 274 142 268 130 C252 116 238 126 222 112 C206 124 178 108 164 120 C148 118 136 126 132 134 C126 146 124 158 120 172Z', '#1a1420') + L('M150 96 C164 80 182 74 200 74 M218 76 C238 82 252 92 260 106', '#5c566c', 3) + L('M128 148 L126 164 M272 146 L275 162 M134 132 l-3 9', '#8a8494', 3);
    }
  };
  let n = 0;
  function buste(id, h, fond) { const u = 'c' + (++n); return `<svg class="buste" viewBox="0 0 400 440" preserveAspectRatio="xMidYMax slice"><rect width="400" height="440" fill="url(#${fond || 'fAube'})"/><g class="souffle">${bustes[id](h || 'calme')}</g></svg>`; }
  return { DEFS, profil: id => profils[id](), buste, noms: Object.keys(bustes), T };
})();
if (typeof module !== 'undefined') module.exports = Figures;
