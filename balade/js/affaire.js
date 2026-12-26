/* Le reste de l'affaire : lieux, rencontres, accusation. Les interrogatoires et les textes des pièces viennent
   de l'affaire compilée (saisons/s1/affaire1.js) ; ce fichier ajoute la mise en scène et les choix de Nakht. */
var Affaire = (function (D, CAS) {
  'use strict';
  const N = D.N, P = D.PIECES, NOMS = {};
  const LIEUDE = { brasserie: 'La réserve à bière', scribes: 'La maison des scribes', jardin: 'Le jardin du lac' };
  for (const s of CAS.suspects.concat(CAS.temoins)) { NOMS[s.id] = s.nom; if (!D.GENS[s.id]) D.GENS[s.id] = s.nom + ', ' + s.titre.charAt(0).toLowerCase() + s.titre.slice(1); }
  NOMS.ipy = 'Ipy';
  for (const i of CAS.indices) if (!P[i.id]) P[i.id] = [i.titre, i.texte, i.scene ? LIEUDE[i.scene] : NOMS[i.source]];
  const ins = s => s.replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1');

  /* ---- questions tirées de l'affaire ---- */
  const cle = r => r.includes('.') ? 'f:q_' + r : 'p:' + r;
  function questions(id) {
    return CAS.gens[id].sujets.map(s => { const n = 'a_' + id + '_' + s.id; N[n] = { d: [[id, ins(s.a), s.a[0] === '(' ? 'inquiet' : 'calme']], fx: (s.grants || []).map(g => 'p:' + g), v: id + '_hub' }; return { t: ins('« ' + s.q + ' »'), si: (s.requires || []).map(cle).join('&'), une: 'q_' + id + '.' + s.id, v: n, suj: 1 }; });
  }
  function rencontre(id, o) {
    const h = id + '_hub'; Object.assign(N, o.n);
    N[id + '_debut'] = o.debut; N[id + '_retour'] = { si: [['f:' + id + '_ferme', id + '_muet']], d: [[id, o.retour, 'calme']], v: h };
    N[id + '_muet'] = { d: [[id, o.muet, 'ferme']], fin: 1 }; N[id + '_fin'] = { d: [[id, o.adieu, 'calme']], fin: 1 };
    N[h] = { si: [['f:' + id + '_ferme', id + '_muet']], choix: (o.plus || []).concat(questions(id), [{ t: 'Lui montrer une pièce', ton: 'Confronter', montrer: id, v: h }, { t: 'L’interroger sur quelqu’un', avis: id, v: h }], D.OBS[id] ? [{ t: 'L’observer de près', ton: 'Chercher les détails', une: 'obs_' + id, obs: id, v: h }] : [], [{ t: 'Partir', v: id + '_fin' }]) };
  }
  /* pièce montrée : réponse prévue, ou un peu de patience perdue */
  const RIEN = { pa: ['Je sais pas ce que c’est, Seigneur.', 'J’ai du travail, Seigneur…'], merou: ['Et alors ?', 'Vous cherchez, ou vous fouillez ?'], hori: ['Cela ne me dit rien.', 'Le rite n’attend pas, Seigneur.'], neferet: ['Pourquoi me montrer cela ?', 'Vous me faites perdre la voix, et le temps.'], khay: ['C’est pas du grain, ça.', 'J’ai des sacs à compter, moi !'], abi: ['Je vends des résines, pas des réponses.', 'Vous montrez cela à tout le monde, ou seulement aux étrangers ?'], dedi: ['(Il hausse les épaules.)', 'Mes plantes ont soif.'], senou: ['Ça ne me dit rien.', 'Ça ne me dit rien.'], pentaour: ['Je ne vois pas le rapport.', 'Je ne vois pas le rapport.'] };
  function montre(id, piece, E) {
    const c = CAS.gens[id].confrontations.find(c => c.pieces.includes(piece)), v = { senou: 's_hub', pentaour: 'p_hub' }[id] || id + '_hub', k = 'm_' + id + ':' + piece;
    if (id === 'senou' && piece === 'poste_senou') return E.pieces.includes('senou_endormi') ? { d: [['senou', 'Je t’ai déjà tout dit.', 'triste']], v } : N.s_poste;
    if (c) { E.f[k] = 1; const n = N[id + '_sur_' + c.pieces[0]]; return { d: [[id, ins(c.a), c.a[0] === '(' ? 'inquiet' : 'calme']], fx: (c.grants || []).map(g => 'p:' + g), v: n && !E.f['s_' + id + c.pieces[0]] ? (E.f['s_' + id + c.pieces[0]] = 1, id + '_sur_' + c.pieces[0]) : v }; }
    if (E.f[k] || id === 'senou' || id === 'pentaour') return { d: [[id, RIEN[id][0], 'calme']], v };
    E.f[k] = 1; const q = E.pat[id] = (E.pat[id] === undefined ? 4 : E.pat[id]) - 1;
    if (q > 0) return { d: [[id, RIEN[id][q > 1 ? 0 : 1], q > 1 ? 'calme' : 'ferme']], v };
    return { d: [[id, 'Assez. Revenez avec quelque chose, ou ne revenez pas.', 'ferme']], fx: ['f:' + id + '_ferme'], fin: 1, alerte: NOMS[id] + ' ne te parlera plus.' };
  }
  function avis(id, sur, E) { let a = CAS.gens[id].avis[sur]; if (Array.isArray(a)) a = a.slice().reverse().find(z => !z.requires || z.requires.every(r => E.pieces.includes(r))).a; return { d: [[id, ins(a), a[0] === '(' ? 'inquiet' : 'calme']], v: { senou: 's_hub', pentaour: 'p_hub' }[id] || id + '_hub' }; }

  /* ================= observations ================= */
  D.OBS.merou = { fond: 'fJour', humeur: 'ferme', min: 3, details: { encre: [156, 238, 22, 'De l’encre au coin de la bouche. Il mouille son pinceau comme un élève pressé.'], yeux: [237, 181, 26, 'Les yeux rougis. Pas une nuit : des semaines.'], calame: [303, 132, 34, 'Un calame derrière l’oreille, usé jusqu’à la corde.'], habit: [110, 400, 46, 'Du lin fin, mais reprisé trois fois au même endroit.'], front: [200, 118, 24, 'Le front haut. Il tient à ce qu’on le voie.'] }, question: 'Qu’est-ce qui le ronge ?', conclusions: [['f:o_merou_envie', 'La jalousie. Il ne pense qu’à ce titre perdu.'], ['f:o_merou_pere', 'Le manque. Il copie la nuit pour payer quelque chose, ou quelqu’un.'], ['f:o_merou_remords', 'Le remords. Il a fait du mal à Ipy.']] };
  D.OBS.neferet = { fond: 'fNuit', humeur: 'calme', min: 3, details: { yeux: [163, 184, 28, 'Des cernes sous le fard. Le fard est neuf, les cernes non.'], lotus: [200, 100, 30, 'Un lotus frais à la coiffe. Il a été cueilli cette nuit.'], herbe: [298, 266, 24, 'Un pétale bleu pris dans la perruque.'], collier: [200, 380, 50, 'Un beau collier. Plusieurs années de chant ne suffiraient pas.'], bouche: [200, 249, 22, 'Les lèvres peintes, la mâchoire serrée.'] }, question: 'Où a-t-elle passé la nuit ?', conclusions: [['f:o_neferet_ville', 'Chez elle, en ville. Elle a mal dormi.'], ['f:o_neferet_jardin', 'Ici, dehors, et pas seule.'], ['f:o_neferet_pleure', 'Ici, à pleurer Ipy.']] };
  D.OBS.khay = { fond: 'fJour', humeur: 'ironie', min: 3, details: { sueur: [262, 122, 30, 'Il sue. Il n’a encore rien porté ce matin.'], son: [112, 394, 40, 'Du son et de l’orge sur l’épaule. Il a remué des sacs cette nuit.'], yeux: [246, 181, 30, 'Il rit, mais ses yeux comptent les sacs derrière moi.'], bouche: [200, 254, 24, 'Un sourire de marchand, posé là pour moi.'], echarpe: [220, 400, 44, 'Une étoffe de bonne qualité pour un homme de poussière.'] }, question: 'De quoi a-t-il peur ?', conclusions: [['f:o_khay_meurtre', 'Qu’on découvre ce qu’il a fait à Ipy.'], ['f:o_khay_compte', 'Qu’on compte ses sacs.'], ['f:o_khay_abi', 'De quelqu’un d’autre, dans ce temple.']] };
  D.OBS.hori = { fond: 'fEau', humeur: 'calme', min: 3, details: { rasoir: [239, 122, 24, 'Une coupure de rasoir. Un prêtre ne se coupe pas : sa main tremblait.'], bouche: [140, 232, 26, 'Il se mord l’intérieur de la joue.'], yeux: [237, 181, 26, 'Il regarde le bassin quand il croit que je note.'], etole: [170, 400, 46, 'L’étole est nouée à l’envers.'], crane: [180, 78, 26, 'Le crâne rasé de frais, comme la règle l’exige.'] }, question: 'Que protège-t-il ?', conclusions: [['f:o_hori_meurtre', 'Lui-même : il a tué, ou aidé à tuer.'], ['f:o_hori_dieu', 'L’honneur du temple.'], ['f:o_hori_autre', 'Une autre personne.']] };

  /* ================= rencontres ================= */
  rencontre('pa', {
    debut: { d: [['pa', 'C’est fermé, Seigneur. J’ai pas le droit d’ouvrir. C’est moi qui garde.', 'inquiet'], ['', 'Douze ans, une clé plus lourde que lui, et les deux mains refermées dessus.']], choix: [
      { t: 'S’accroupir, et sortir la palette brisée.', ton: 'Lui faire confiance', fx: ['c:pa+1', 't:humain+1'], v: 'pa_o1' }, { t: '« C’est toi le gardien. Dis-moi la règle, je la suivrai. »', ton: 'Le respecter', fx: ['c:pa+1', 't:rigueur+1'], v: 'pa_o2' }, { t: '« Le vizir t’ordonne d’ouvrir. »', ton: 'Commander', fx: ['c:pa-1', 't:dur+1'], v: 'pa_o3' }] },
    n: { pa_o1: { d: [['pa', 'Elle est vraiment cassée… Ça fait mal ?', 'triste'], ['nakht', 'Seulement quand il pleut.', 'ironie'], ['pa', '(Il réfléchit, puis tourne la clé.) Vous touchez pas aux bouchons.', 'calme']], v: 'pa_hub' }, pa_o2: { d: [['pa', 'La règle, c’est : personne tout seul avec les jarres. Jamais. Vous restez avec moi.', 'calme'], ['', 'Il l’a récitée comme une prière. Un peu trop vite à la fin.']], v: 'pa_hub' }, pa_o3: { d: [['pa', 'Oui, Seigneur. Pardon, Seigneur.', 'inquiet'], ['', 'La clé tremble contre la serrure. J’ai fait peur à un enfant. Bon début.']], v: 'pa_hub' },
      pa_sur_crochet_mesure: { d: [['pa', 'Vous allez l’écrire ?', 'triste']], choix: [
        { t: '« Je l’écrirai. Sans ton nom. »', ton: 'Le protéger', fx: ['t:humain+1', 'c:pa+1', 'f:pa_protege'], v: 'pa_s1' }, { t: '« Je l’écrirai comme c’est arrivé. »', ton: 'Dire vrai', fx: ['t:rigueur+1'], v: 'pa_s2' }, { t: '« Un homme est mort, Pa. »', ton: 'Lui faire porter', fx: ['t:dur+1', 'c:pa-2', 'f:pa_ferme'], v: 'pa_s3' }], alerte: 'Pa s’en souviendra.' },
      pa_s1: { d: [['pa', '(Il renifle, et hoche la tête, très sérieux.)', 'calme']], v: 'pa_hub' }, pa_s2: { d: [['pa', 'Alors écrivez aussi que j’ai couru. J’ai couru tout le long.', 'triste']], v: 'pa_hub' }, pa_s3: { d: [['pa', '(Il ne pleure pas. Il serre la clé et regarde le mur.)', 'triste'], ['', 'Je le savais, qu’il ne fallait pas. Je l’ai dit quand même.']], fin: 1, alerte: 'Pa ne te parlera plus.' } },
    retour: 'Vous revoilà, Seigneur.', muet: '(Il fait non de la tête, la clé dans le poing.)', adieu: 'Je referme derrière vous.' });

  rencontre('merou', {
    debut: { d: [['merou', 'Doucement, les petits… (Il pose son pinceau.) Nakht. Le grand Nakht. On nous citait vos rapports en exemple, à l’école. Avant.', 'ironie']], choix: [
      { t: '« Et maintenant ? »', ton: 'Encaisser', fx: ['t:humain+1', 'c:merou+1'], v: 'merou_o1' }, { t: '« On cite encore les vôtres ? »', ton: 'Rendre le coup', fx: ['t:dur+1', 'c:merou-1'], v: 'merou_o2' }, { t: '« Votre emploi du temps d’hier, s’il vous plaît. »', ton: 'S’en tenir aux faits', fx: ['t:rigueur+1'], v: 'merou_o3' }] },
    plus: [{ t: '« Pour qui copiez-vous, la nuit ? »', ton: 'Toucher juste', si: 'f:o_merou_pere&!p:merou_aveu', une: 's_merou1', v: 'merou_pere1' }, { t: '« Vous êtes pauvre, vexé et en colère. Ça fait trois raisons. »', ton: 'Accuser', si: 'f:q_merou.ipy&!p:merou_aveu', une: 's_merou2', fx: ['t:dur+1', 'f:merou_ferme'], v: 'merou_casse' }],
    n: { merou_o1: { d: [['merou', 'Maintenant, on dit aux élèves : relisez-vous.', 'triste'], ['', 'C’est mérité. C’est même bien tourné.']], v: 'merou_hub' }, merou_o2: { d: [['merou', '(Il rit, sans joie.) Touché. Posez vos questions.', 'ferme']], v: 'merou_hub' }, merou_o3: { d: [['merou', 'Le même ton que dans vos rapports. Allez-y.', 'calme']], v: 'merou_hub' },
      merou_pere1: { d: [['merou', '(Il regarde ses doigts tachés.) … Mon père. Ses entrailles le brûlent. J’ai lu un rouleau de médecine, hier, sans le dire. Et je copie l’Hymne à Ptah pour Abi, contre du cuivre, pour payer les remèdes.', 'triste'], ['merou', 'C’est interdit, je sais. Ipy ne l’a jamais su. S’il l’avait su, il m’aurait chassé, et il aurait eu raison.', 'triste']], fx: ['p:merou_aveu', 'c:merou+1', 't:humain+1'], v: 'merou_hub', alerte: 'Mérou s’en souviendra.' },
      merou_casse: { d: [['merou', 'Trois raisons. Vous les aviez comptées aussi, pour le cordonnier ?', 'ferme'], ['', 'Huit enfants ont levé la tête. Aucun ne m’oubliera.']], fin: 1, alerte: 'Mérou ne te parlera plus.' } },
    retour: 'Encore vous. Les petits, continuez sans moi.', muet: 'La leçon n’est pas finie.', adieu: 'Relisez-vous, Nakht.' });

  rencontre('hori', {
    debut: { d: [['hori', 'Ne franchissez pas l’eau, Seigneur. Vous n’êtes pas purifié.', 'calme'], ['nakht', 'Il paraît que ça ne part pas à l’eau.', 'ironie']], choix: [
      { t: 'Se laver les mains, lentement, et attendre.', ton: 'Respecter le rite', fx: ['t:humain+1', 'c:hori+1'], v: 'hori_o1' }, { t: '« Un homme est mort pendant votre service. »', ton: 'Aller droit', fx: ['t:rigueur+1'], v: 'hori_o2' }, { t: 'Traverser le bassin, sandales aux pieds.', ton: 'Provoquer', fx: ['t:dur+1', 'c:hori-1'], v: 'hori_o3' }] },
    plus: [{ t: '« Qui protégez-vous, Hori ? »', ton: 'Toucher juste', si: 'f:o_hori_autre&!p:hori_liaison', une: 's_hori1', v: 'hori_autre1' }, { t: '« Le grand prêtre sait-il où vous passez vos nuits ? »', ton: 'Menacer', si: 'p:traces_amants&!p:hori_liaison', une: 's_hori2', fx: ['t:dur+2', 'f:hori_ferme'], v: 'hori_menace' }],
    n: { hori_o1: { d: [['hori', '(Il incline la tête.) Peu de gens du dehors prennent ce temps. Parlez.', 'calme']], v: 'hori_hub' }, hori_o2: { d: [['hori', 'Et je prierai pour lui soixante-dix jours. Que voulez-vous savoir ?', 'calme']], v: 'hori_hub' }, hori_o3: { d: [['hori', '(Il suit des yeux chaque empreinte mouillée.) Il faudra tout recommencer.', 'ferme'], ['', 'Je crois qu’il ne parlait pas seulement du dallage.']], v: 'hori_hub' },
      hori_autre1: { d: [['hori', '(Il ferme les yeux.) Vous n’avez pas le droit de me le demander.', 'triste'], ['nakht', 'Non. Je le demande quand même.', 'calme'], ['hori', 'Néferet. Nous étions ensemble au bassin, de la 4e à la 6e heure. Ipy n’en a jamais rien su. Que cela reste entre l’eau et nous, si vous le pouvez.', 'triste']], fx: ['p:hori_liaison', 't:humain+1'], v: 'hori_hub', alerte: 'Hori s’en souviendra.' },
      hori_menace: { d: [['hori', 'Néferet. De la 4e à la 6e heure, au bassin. Voilà. Allez le lui dire, au grand prêtre.', 'ferme'], ['hori', 'On m’avait dit que vous aviez changé.', 'triste']], fx: ['p:hori_liaison'], fin: 1, alerte: 'Hori ne te parlera plus.' } },
    retour: 'Vous revenez. L’eau aussi, chaque matin.', muet: '(Il prie. Il priera tant que je serai là.)', adieu: 'Que votre cœur soit léger sur la balance.' });

  rencontre('neferet', {
    debut: { d: [['neferet', 'On m’a dit qu’un scribe viendrait. On ne m’a pas dit qu’il aurait l’air plus triste que nous.', 'calme']], choix: [
      { t: '« Vous connaissiez bien Ipy ? »', ton: 'Détourner', fx: ['t:rigueur+1'], v: 'neferet_o1' }, { t: '« J’ai perdu quelqu’un, moi aussi. Par ma faute. »', ton: 'Se livrer', fx: ['t:humain+1', 'c:neferet+1'], v: 'neferet_o2' }, { t: '« Gardez vos chants. Je viens pour des réponses. »', ton: 'Couper', fx: ['t:dur+1', 'c:neferet-1'], v: 'neferet_o3' }] },
    plus: [{ t: '« Ce lotus a été cueilli cette nuit. Vous n’étiez pas seule. »', ton: 'Toucher juste', si: 'f:o_neferet_jardin&f:q_neferet.nuit&!p:neferet_liaison', une: 's_nef1', v: 'neferet_lotus' }, { t: '« Vous mentez depuis que je suis entré. »', ton: 'Accuser', si: 'f:q_neferet.nuit', une: 's_nef2', fx: ['t:dur+1', 'f:neferet_ferme'], v: 'neferet_casse' }],
    n: { neferet_o1: { d: [['neferet', 'Personne ne connaissait bien Ipy. C’était sa façon d’être aimable.', 'calme']], v: 'neferet_hub' }, neferet_o2: { d: [['neferet', '(Elle vous regarde pour la première fois.) Alors vous savez qu’on continue. On chante, on range, on continue.', 'triste']], v: 'neferet_hub' }, neferet_o3: { d: [['neferet', 'Je ne chantais pas, Seigneur.', 'ferme']], v: 'neferet_hub' },
      neferet_lotus: { d: [['neferet', '(Elle porte la main à sa coiffe.) … Hori. Au bassin, de la 4e à la 6e heure. Je n’avais pas quitté le temple.', 'inquiet'], ['neferet', 'Je suis veuve, il est prêtre de service. Vous imaginez ce qu’on en ferait. Ipy ignorait tout.', 'triste']], fx: ['p:neferet_liaison'], v: 'neferet_hub', alerte: 'Néferet s’en souviendra.' },
      neferet_casse: { d: [['neferet', 'Tout le monde ment à un homme comme vous. C’est une politesse.', 'ferme'], ['', 'Elle s’est remise à tresser. Pour elle, je suis déjà sorti.']], fin: 1, alerte: 'Néferet ne te parlera plus.' } },
    retour: 'Vous avez encore une question. On les entend venir, avec vous.', muet: '(Elle tresse, et ne lève pas les yeux.)', adieu: 'Fermez doucement. Les fleurs craignent l’air du matin.' });

  rencontre('khay', {
    debut: { d: [['khay', 'Attention au sac ! … Ha ! Le fameux enquêteur. Vous êtes maigre. On ne nourrit plus personne, au tribunal ?', 'ironie']], choix: [
      { t: '« Plus moi, en tout cas. »', ton: 'Rire avec lui', fx: ['t:humain+1', 'c:khay+1'], v: 'khay_o1' }, { t: '« Combien de sacs, ici ? »', ton: 'Compter', fx: ['t:rigueur+1'], v: 'khay_o2' }, { t: '« On vous a entendu menacer un mort. »', ton: 'Attaquer', fx: ['t:dur+1', 'c:khay-1'], v: 'khay_o3' }] },
    plus: [{ t: '« Je ne suis pas venu compter vos sacs. »', ton: 'Toucher juste', si: 'f:o_khay_compte&f:q_khay.dispute&!p:khay_fraude', une: 's_khay1', v: 'khay_sacs' }, { t: '« Ipy allait vous prendre. Il est mort. Ça tombe bien. »', ton: 'Accuser', si: 'f:q_khay.dispute&!p:khay_fraude', une: 's_khay2', fx: ['t:dur+1', 'f:khay_ferme'], v: 'khay_casse' }],
    n: { khay_o1: { d: [['khay', '(Il me lance une galette.) Tenez. Un homme qui mange est un homme qui écoute.', 'ironie'], ['', 'Elle était bonne. C’est agaçant.']], v: 'khay_hub' }, khay_o2: { d: [['khay', 'Combien… ? Beaucoup ! Pourquoi, on m’accuse d’en manquer ?', 'inquiet']], v: 'khay_hub' }, khay_o3: { d: [['khay', 'Je menace tout le monde ! Demandez à mon âne !', 'ferme']], v: 'khay_hub' },
      khay_sacs: { d: [['khay', '(Le rire s’éteint d’un coup.) … Vrai ? Bon. Je réclame plus de bière que mes hommes n’en boivent. Le surplus, je le revends. Ipy allait le voir après le repos.', 'inquiet'], ['khay', 'Voler, oui. Tuer Ipy ? Il me faisait peur, ce maigre. On ne tue pas ce qui fait peur, on l’évite.', 'triste']], fx: ['p:khay_fraude', 't:humain+1'], v: 'khay_hub', alerte: 'Khay s’en souviendra.' },
      khay_casse: { d: [['khay', 'Dehors ! Dehors, le briseur de cordonniers !', 'ferme'], ['', 'Même les sacs avaient l’air d’accord avec lui.']], fin: 1, alerte: 'Khay ne te parlera plus.' } },
    retour: 'Encore vous ! Prenez garde où vous marchez.', muet: 'J’ai dit dehors !', adieu: 'Et mangez quelque chose !' });

  rencontre('abi', {
    debut: { d: [['abi', 'Résines, encens, myrrhe. Et, je suppose, un coupable tout trouvé.', 'ironie']], choix: [
      { t: '« On va vous accuser parce que vous venez d’ailleurs. J’aimerais mieux une meilleure raison. »', ton: 'Être franc', fx: ['t:humain+1', 'c:abi+1'], v: 'abi_o1' }, { t: '« Je n’ai encore personne. Où étiez-vous ? »', ton: 'Rester neutre', fx: ['t:rigueur+1'], v: 'abi_o2' }, { t: '« On dit que vous vendez des poisons. »', ton: 'Répéter la rumeur', fx: ['t:dur+1', 'c:abi-1'], v: 'abi_o3' }] },
    plus: [{ t: '« Mérou a un père malade. Vous le saviez ? »', ton: 'Tendre la main', si: 'c:abi>0&p:lettre_pere&!p:abi_aveu', une: 's_abi1', v: 'abi_pere' }],
    n: { abi_o1: { d: [['abi', '(Il repose sa balance.) Voilà sept ans que j’attends que quelqu’un d’ici dise cette phrase. Demandez.', 'calme']], v: 'abi_hub' }, abi_o2: { d: [['abi', 'En ville. Mais vous vérifierez, n’est-ce pas ? Tant mieux.', 'calme']], v: 'abi_hub' }, abi_o3: { d: [['abi', 'On dit aussi que vous envoyez des innocents aux carrières. Nous voilà deux à avoir une réputation.', 'ferme']], v: 'abi_hub' },
      abi_pere: { d: [['abi', 'Je le sais. C’est pour cela que je paie ses copies de l’Hymne plus cher qu’elles ne valent. Dix copies, pour les revendre à Canaan. C’est interdit, et je recommencerai.', 'triste'], ['abi', 'Je vends du pavot aux médecins de la ville. De la mandragore, jamais.', 'calme']], fx: ['p:abi_aveu'], v: 'abi_hub', alerte: 'Abi s’en souviendra.' } },
    retour: 'La boutique est ouverte. Même pour vous.', muet: 'Je n’ai plus rien à vendre au vizir.', adieu: 'Allez en paix. Et sentez-moi ça, c’est cadeau.' });

  rencontre('dedi', {
    debut: { d: [['', 'Un vieil homme arrose des roses qui n’en ont pas besoin. Il m’a vu. Il continue.']], choix: [
      { t: 'S’asseoir au bord de l’eau, sans rien dire.', ton: 'Attendre', fx: ['t:humain+1', 'c:dedi+1'], v: 'dedi_o1' }, { t: '« Vous travaillez la nuit. Vous avez donc vu la nuit. »', ton: 'Raisonner', fx: ['t:rigueur+1'], v: 'dedi_o2' }, { t: 'Poser la main sur l’arrosoir.', ton: 'L’arrêter', fx: ['t:dur+1', 'c:dedi-1'], v: 'dedi_o3' }] },
    n: { dedi_o1: { d: [['', 'Le soleil a pris un doigt de plus sur le mur. Puis il a parlé le premier.'], ['dedi', 'Les gens posent toujours leurs questions avant de regarder. Vous, vous avez regardé.', 'calme']], v: 'dedi_hub' }, dedi_o2: { d: [['dedi', 'J’ai vu des feuilles. (Un temps.) Demandez toujours.', 'calme']], v: 'dedi_hub' }, dedi_o3: { d: [['dedi', '(Il attend que je retire ma main. Il a tout son temps, moi non.)', 'ferme']], v: 'dedi_hub' } },
    retour: '(Il me tend une figue.)', muet: '(Il arrose.)', adieu: 'Passez par l’allée.' });

  /* Senou et Pentaour : pièces, avis, pharmacie */
  const av = (h, id) => { const L = N[h].choix, i = L.length - 1; L.splice(i, 0, { t: 'Lui montrer une pièce', montrer: id, v: h }, { t: 'L’interroger sur quelqu’un', avis: id, v: h }); }; av('s_hub', 'senou'); av('p_hub', 'pentaour');
  N.p_hub.choix.splice(4, 0, { t: ins('« Où trouve-t-on de la mandragore, ici ? »'), si: 'p:rapport_medecin', une: 'qp_poison', v: 'p_pharma' });
  N.p_pharma = { d: [['pentaour', 'À la pharmacie de la Maison de Vie. Le registre montre une sortie, il y a deux jours : le prêtre Hori en a pris pour le vieux Ankh, qui souffre du dos. Ailleurs, je ne sais pas.', 'calme']], fx: ['p:pharmacie'], v: 'p_hub' };

  /* ================= ce qu'on examine ================= */
  const E = (id, t, p) => { N['e_' + id] = { d: t.map(x => ['', x]), fx: p === 0 ? [] : ['p:' + (p || id)], fin: 1 }; };
  E('tablette_brasserie', ['Une écriture d’enfant, appliquée, la langue tirée. « 9e h : le prêtre Hori, jarres de libation. 10e h : Khay, rations de bière. Fin de la 10e h : tout vérifié, bouchons secs, une seule marque ; fermé à clé. »', '« 11e h : la chanteuse Néferet, bière de libation. 1re h de la nuit : Senou, jarre du scribe en chef. » Il a dessiné une petite jarre à la fin. Elle sourit.']);
  E('crochet_sceau', ['Le sceau à l’épi d’orge pend près de la porte, à portée de main de quiconque se trouve ici. Dessous, un pot d’argile fraîche, pour réparer les bouchons.']);
  E('crochet_mesure', ['Un crochet marqué « mesure de libation ». Vide. Dessous, un cercle net dans la poussière, là où le vase est resté posé un temps.']);
  E('porte_arriere', ['Une porte de service, barrée de l’intérieur par une poutre. La poussière tout autour est intacte. Personne n’est entré par là.']);
  E('jarres_libation', ['Quatre jarres au signe de l’eau, celles des prêtres. Leurs bouchons sont secs et fendillés : on les a purifiées à la 9e heure.']);
  E('petale_lotus', ['Un pétale de lotus bleu, tombé sous l’étagère. Juste au-dessus, une place vide entre deux jarres : celle du scribe en chef.']);
  E('etageres', ['Trois rangs de jarres, chacune au signe de son buveur. Tout un temple, rangé par soif.'], 0);
  E('ecole', ['La tablette de présence. Huit élèves, huit marques. De la 11e heure du jour à la 1re heure de la nuit, leçon d’écriture « sans interruption ».']);
  E('promotion', ['La liste des promotions. Le titre de scribe royal des archives va à un autre. En marge, de la main d’Ipy : « Mérou : talent, mais pas de sérieux. »', 'J’ai lu la même chose sur moi, un jour. C’était l’inverse.']);
  E('caricature_ok', ['Un ibis à tête d’âne, assis sur un tas de rouleaux. Légende : « Ipy, roi des papyrus. » Je reconnais le trait : celui de Mérou. C’est cruel. C’est aussi très bien dessiné.'], 'caricature');
  E('lettre_pere', ['Une lettre, pliée et repliée jusqu’à l’usure. « Notre père ne dort plus, ses entrailles le brûlent. Cherche un remède dans les rouleaux du temple, si tu le peux. » C’est signé : ta sœur.']);
  E('copie_hymne', ['Sous la natte, l’Hymne à Ptah recopié sur papyrus neuf, et une tablette de commande : « Pour Abi : dix copies, payées en cuivre. » Les hymnes du temple ne se copient pas sans permission.']);
  E('nattes', ['Huit nattes, huit écritoires. Sur l’une, un élève a écrit quarante fois : « J’écoute mon maître. » La quarantième est à l’envers.'], 0);
  E('traces_amants', ['Une natte froissée. Dans la terre meuble, deux paires de sandales, un homme et une femme. Et un ruban de lin bleu, noué d’une amulette de Hathor, la déesse qui ne juge pas.']);
  E('bassin', ['L’eau garde encore un peu de nuit au fond. Les lotus s’ouvrent quand même.'], 0);
  E('arrosoir', ['Une cruche à long bec, humide. La terre est mouillée autour de chaque plante, dans l’ordre, comme une page d’écriture.'], 0);
  E('purification', ['La tablette des prêtres de service. « Hori et trois autres : bain au lac de la 10e à la 12e heure, rasage, rinçage de la bouche au natron. Puis rite du soir jusqu’à la nuit. » Aucun prêtre n’a quitté le groupe.']);
  E('cuve', ['Une eau si calme que j’y vois mon visage. Je ne m’attarde pas.'], 0);
  E('linges', ['Trois linges mis à sécher, pliés au même pli. Ici, même l’eau obéit.'], 0);
  E('couronnes', ['Des guirlandes de libation : lotus bleu, feuilles de saule, et de petits fruits jaunes. Des fruits de mandragore, séchés. Toutes les chanteuses en tressent.']);
  E('harpe', ['Une harpe. J’ai pincé une corde, sans réfléchir. Elle a sonné juste, et tout le monde a cessé de respirer.'], 0);
  E('programme', ['L’ordre des chants de la décade. L’hymne du soir revient toujours à la même voix : Néferet.'], 0);
  E('sacs', ['Des sacs d’orge. Certains sont pleins, d’autres font semblant.'], 0);
  E('silos', ['Trois silos scellés. Sur les portes, le sceau de Khay, frappé fort, comme il parle.'], 0);
  E('comptes', ['Les comptes de Khay. Des colonnes propres, trop propres, et une tache de bière là où le total devrait être.'], 0);
  E('epices', ['Encens, myrrhe, natron, résine de térébinthe. Je connais les cinq odeurs. Pas de mandragore.'], 0);
  E('encens', ['Un filet de fumée. Abi fait brûler son propre encens. Ça ne se fait pas, chez les marchands. Ou seulement quand on a perdu quelqu’un.'], 0);
  E('coffre', ['Un coffre de voyage, fermé, prêt depuis longtemps. Un étranger ne défait jamais tout à fait ses bagages.'], 0);
  const L = D.LIEUX; L.porte.fond = 'fAube'; L.archives.fond = 'fLampe';
  const qui = (id, x, sc) => ({ id, x, sc, debut: id + '_debut', suite: id + '_retour', deja: 'f:vu_' + id }), z = (id, nom, r, x, o) => Object.assign({ id, nom, z: r, x, n: 'e_' + id }, o);
  L.reserve = { nom: 'La réserve à bière', fond: 'fLampe', depart: 1440, dir: -1, sol: 772, accueil: 'pa', gens: [qui('pa', 1230, .8)], feux: [], sortie: 1, zones: [z('porte_arriere', 'Une porte', [80, 150, 180, 420], 300), z('etageres', 'Les étagères', [330, 130, 540, 100], 560), z('petale_lotus', 'Un éclat bleu', [566, 716, 66, 42], 540), z('jarres_libation', 'Quatre jarres', [880, 570, 320, 140], 860), z('crochet_sceau', 'Un sceau', [1012, 200, 62, 90], 1010), z('crochet_mesure', 'Un crochet', [1156, 200, 70, 118], 1130), z('tablette_brasserie', 'Une tablette', [1262, 292, 124, 148], 1380)] };
  L.scribes = { nom: 'La maison des scribes', fond: 'fJour', depart: 240, dir: 1, sol: 778, gens: [qui('merou', 830)], feux: [], sortie: 1, zones: [z('ecole', 'Une tablette', [296, 244, 138, 172], 390), z('promotion', 'Une liste', [508, 250, 164, 164], 620), z('nattes', 'Les nattes', [220, 640, 460, 130], 460), z('lettre_pere', 'Une lettre', [1066, 480, 108, 24], 1110), z('caricature', 'Un ostracon', [1034, 232, 122, 124], 1180, { eclats: 1 }), z('copie_hymne', 'Sous la natte', [1510, 726, 134, 36], 1480)] };
  L.bassin = { nom: 'Le jardin du lac', fond: 'fJardin', depart: 260, dir: 1, sol: 786, gens: [qui('dedi', 1400)], feux: [], sortie: 1, zones: [z('bassin', 'L’eau', [500, 600, 560, 80], 620), z('traces_amants', 'Une natte froissée', [850, 716, 340, 76], 830), z('arrosoir', 'Une cruche', [1476, 636, 140, 100], 1560)] };
  L.purification = { nom: 'La maison de purification', fond: 'fEau', depart: 240, dir: 1, sol: 780, gens: [qui('hori', 950)], feux: [], sortie: 1, zones: [z('purification', 'Une tablette', [700, 434, 114, 134], 680), z('cuve', 'La cuve', [930, 590, 360, 110], 1150), z('linges', 'Des linges', [1296, 376, 140, 120], 1390)] };
  L.chanteuses = { nom: 'La salle des chanteuses', fond: 'fNuit', depart: 1440, dir: -1, sol: 780, gens: [qui('neferet', 760)], feux: [], sortie: 1, zones: [z('couronnes', 'Des guirlandes', [820, 230, 430, 110], 1040), z('programme', 'Une tablette', [616, 376, 104, 124], 570), z('harpe', 'Une harpe', [1190, 396, 104, 296], 1170)] };
  L.greniers = { nom: 'Les greniers', fond: 'fJour', depart: 260, dir: 1, sol: 786, gens: [qui('khay', 1130)], feux: [], sortie: 1, zones: [z('silos', 'Les silos', [580, 230, 240, 200], 700), z('sacs', 'Les sacs', [330, 570, 540, 170], 600), z('comptes', 'Une tablette', [1244, 402, 104, 114], 1290)] };
  L.marche = { nom: 'L’étal d’Abi', fond: 'fAube', depart: 900, dir: -1, sol: 780, gens: [qui('abi', 560)], feux: [], sortie: 1, zones: [z('epices', 'Les épices', [286, 520, 340, 56], 400), z('encens', 'De la fumée', [634, 400, 70, 162], 720), z('coffre', 'Un coffre', [142, 620, 100, 98], 270)] };
  for (const k of ['reserve', 'scribes', 'purification', 'chanteuses', 'greniers']) delete D.FERMES[k];

  /* ================= déductions ================= */
  const q = (id, a, b, t, c) => D.DEDUC.push({ id, a, b, q: ins(t), c: c.map(ins) });
  q('temps', ['bouchon_mou'], ['bouchon_durci', 'tablette_brasserie'], 'Une argile encore molle à la 1re heure de la nuit.', ['La jarre a été touchée après la vérification de Pa.', 'Pa a mal séché ses bouchons.', 'Senou l’a abîmée en la portant.']);
  q('absence', ['pa_seule'], ['tablette_brasserie', 'crochet_mesure', 'crochet_sceau'], 'Dix respirations, peut-être plus.', ['C’est trop court pour faire quoi que ce soit.', 'C’est assez pour ouvrir une jarre et la refermer.', 'Pa invente une absence pour se couvrir.']);
  q('alibi', ['hori_liaison', 'neferet_liaison', 'dedi_amants'], ['rapport_medecin'], 'Deux amants au bassin, à l’heure où Ipy mourait.', ['Ils sont hors de cause, tous les deux.', 'Le poison travaille seul : être ailleurs ne prouve rien.', 'Dedi ment pour eux.']);
  q('rente', ['neferet_veuve'], ['registre', 'registre_lumiere', 'ostracon'], 'Une dotation, et celle qui veille sur elle.', ['Cette dotation ne concernait plus personne.', 'La correction d’Ipy lui coûtait deux aroures sur trois.', 'Ipy voulait lui en donner davantage.']);
  q('rations', ['khay_fraude'], ['visiteurs', 'tablette_brasserie'], 'Des rations trop larges, un contrôle annoncé.', ['Khay avait tout à craindre du retour d’Ipy au travail.', 'Khay risquait une remontrance, rien de plus.', 'Khay volait pour le compte d’un autre.']);
  q('copies', ['merou_aveu', 'copie_hymne'], ['abi_aveu', 'visiteurs', 'lettre_pere'], 'Des hymnes copiés la nuit.', ['Mérou volait par orgueil.', 'Mérou vendait des hymnes pour soigner son père.', 'Abi tenait Mérou par le chantage.']);

  /* ================= après le verdict ================= */
  const CODA = {
    victoire: { humain: 'Le vizir m’a tendu une palette neuve. J’ai demandé à garder l’ancienne. Celle-là, au moins, sait ce que coûte une ligne.', rigueur: 'Le vizir a relu mon rapport deux fois et n’a rien corrigé. Je l’ai relu une troisième fois, moi. On ne sait jamais.', dur: 'J’avais raison. Personne, au temple, ne m’a dit au revoir. Les deux choses sont vraies.', '': 'Cette fois, j’étais sûr. J’avais oublié le bruit que ça fait : aucun.' },
    ruine: 'Iry, et maintenant un autre nom. Je les écris l’un sous l’autre, tous les soirs. L’encre ne manque pas.', insuffisant: 'Le vizir n’a pas crié. Il a dit : « Tu n’étais pas sûr. » Et c’était pire.',
    pa: 'Dans mon rapport, il est écrit qu’« un aide » a quitté la réserve. Pa ne saura jamais lire cette ligne. Moi, si.', senou: 'Je n’ai pas écrit que Senou avait dormi. Il m’a salué par mon nom, à la porte.'
  };
  function juge(rep, E, core) {
    const f = {}; for (const p of E.pieces) f[p] = true; const r = core.evaluer(CAS, rep, f), t = (r.fin.texte || '').split(/\n\n+/), c = [];
    if (r.issue === 'victoire') { c.push(CODA.victoire[E.trait || '']); if (E.f.pa_protege) c.push(CODA.pa); if (E.f.promesse_senou) c.push(CODA.senou); } else c.push(CODA[r.issue]);
    return { issue: r.issue, titre: r.fin.titre, texte: t.map(ins), coda: c.map(ins), qui: rep.coupable };
  }
  const insec = o => { for (const k of Object.keys(o)) if (typeof o[k] === 'string') { if (k !== 'si' && / /.test(o[k])) o[k] = ins(o[k]); } else if (o[k] && typeof o[k] === 'object') insec(o[k]); };
  [N, D.OBS, D.DEDUC, RIEN, CAS.savoirs, CAS.aides].forEach(insec); for (const p of Object.values(P)) p[1] = ins(p[1]);
  const visibles = (L, E) => L.filter(o => !o.apparait || o.apparait.some(p => E.pieces.includes(p)));
  return { CAS, NOMS, montre, avis, juge, visibles, ins };
})(typeof module !== 'undefined' ? require('./donnees.js') : Donnees, typeof module !== 'undefined' ? (global.window = global.window || {}, require('../../saisons/s1/affaire1.js'), window.VERDICT_CASES.s1a1) : window.VERDICT_CASES.s1a1);
if (typeof module !== 'undefined') module.exports = Affaire;
