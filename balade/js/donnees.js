/* Contenu de l'essai : pièces, lieux, dialogues, observations, déductions.
   Conditions : jetons séparés par & ; « p:x » pièce trouvée, « f:x » fait, « o:x » conclusion d'observation, « c:qui>0 » confiance, « ! » négation.
   Effets : « p:x » donne une pièce, « f:x » pose un fait, « c:qui+1 » confiance, « t:trait+1 » caractère. */
var Donnees = (function () {
  'use strict';
  const GENS = { senou: 'Senou, gardien de la porte', pentaour: 'Pentaour, adjoint de l’intendant', nakht: 'Nakht' };
  const PIECES = {
    registre_porte: ['Le registre de la porte', 'Senou y note ce qu’il voit. Jour 19 : Khay entre à la 5e heure ; Abi sort à la 11e heure ; fermeture de la porte à la 1re heure de la nuit. À la 12e heure, la chanteuse Néferet n’est pas notée à la sortie.', 'La porte'],
    clepsydre: ['La clepsydre de la porte', 'Elle règle les heures de la garde. Senou la remplit au coucher du soleil et la lit à voix haute à chaque heure.', 'La porte'],
    poste_senou: ['Le poste de garde', 'Une natte encore tiède, un pot de bière de dattes aux trois quarts vide, une couverture roulée en oreiller. Quelqu’un a bu, puis s’est étendu.', 'La porte'],
    senou_livraison: ['La livraison de Senou', 'Senou a porté la jarre et le pain à Ipy à la 2e heure de la nuit. Ipy lui a demandé de le sceller : il ne voulait voir personne avant l’aube. Senou a scellé du chacal.', 'Senou'],
    livraison_pentaour: ['Le repas d’Ipy, selon Pentaour', 'Chaque soir, Senou porte à Ipy sa jarre et son pain, puis scelle la porte à sa demande. Pentaour ne sait pas l’heure exacte : il était déjà rentré.', 'Pentaour'],
    senou_endormi: ['Senou s’est assoupi', 'Senou reconnaît avoir dormi un moment après la 3e heure, à son poste. Il maintient que la porte des archives n’a pas été ouverte : le scellé le prouve.', 'Senou'],
    bouchon_durci: ['Un bouchon devenu dur', 'Quand Senou a pris la jarre à la 1re heure de la nuit, l’argile du bouchon collait. Quand il l’a remise à Ipy, une heure plus tard, elle avait durci.', 'Senou'],
    ouverture: ['L’ouverture de la salle', 'À l’aube, Senou a frappé. Pas de réponse. Pentaour a examiné le scellé du chacal : intact, la corde non coupée. Ils l’ont brisé ensemble. Le médecin Nebamon est arrivé une heure plus tard.', 'Pentaour'],
    corps: ['Le corps d’Ipy', 'Ipy est étendu face contre terre sur sa natte. Aucune blessure, aucune marque au cou. Une flaque de vomi près de sa bouche. Ses lèvres sont sèches et fendillées, ses pupilles démesurément dilatées.', 'Les archives'],
    rapport_medecin: ['Le rapport du médecin Nebamon', '« Pupilles dilatées, bouche brûlante et sèche, peau rouge, agitation puis sommeil profond. Ce sont les signes de la mandragore prise en grande quantité. Le pain : rien d’anormal. Au fond de la jarre de bière : odeur âcre de mandragore. »', 'Les archives'],
    scelle: ['Le scellé de la porte', 'L’empreinte du chacal, nette, complète, sans grattage ni double pose. La corde était nouée et cachetée, jamais coupée.', 'Les archives'],
    fenetre: ['La fenêtre à claustra', 'Une fente haute, large d’une main, fermée d’un treillis de pierre. Aucun enfant n’y passerait. La poussière du rebord est intacte.', 'Les archives'],
    plateau: ['Le plateau de repas', 'Un pain à moitié mangé, une coupe d’argile cuite, une jarre de bière marquée du signe de la palette, celle du scribe en chef. La jarre est presque vide. Son bouchon a roulé plus loin.', 'Les archives'],
    bouchon: ['Le bouchon brisé', 'L’argile garde l’empreinte de l’épi d’orge, le sceau de la brasserie. Mais l’épi est imprimé deux fois, légèrement décalé, comme si le sceau avait été posé une seconde fois sur l’argile.', 'Les archives'],
    registre: ['Le registre des dotations', 'Une ligne a été grattée à la pierre ponce puis réécrite d’une encre encore fraîche, de la main d’Ipy : « Dotation du ka de Ptahmose, scribe : une aroure, parcelle de l’Étang. »', 'Les archives'],
    registre_lumiere: ['Sous le grattage', 'À la lumière rasante, on devine le texte effacé : « …trois aroures, parcelle du Canal ; usufruit à l’épouse du défunt, chargée de son culte. » Cette ligne est ancienne : l’encre brunie date de plusieurs années.', 'Les archives'],
    visiteurs: ['La tablette des visiteurs', 'Jour 19 : Khay à la 6e heure (mesures de grain) ; Hori à la 8e heure (calendrier des offrandes) ; Mérou à la 9e heure, qui a lu un rouleau médical sur les maux d’entrailles. Personne d’autre.', 'Les archives'],
    memento: ['Le pense-bête d’Ipy', 'Au bas de la tablette des visiteurs, à l’encre rouge : « Pour mon coffret, si ma mémoire flanche. Un : celui qui compte les jours. Deux : celui qui veille sur la nuit des morts. Trois : ce qui remplit les greniers. Quatre : celui qui nous apprit à écrire. »', 'Les archives'],
    ostracon: ['Un brouillon sur éclat de calcaire', 'Dans le coffret, de la main d’Ipy, griffonné en hâte : « Parcelle du Canal, trois aroures, attribuées à tort au culte de Ptahmose. Cadastre royal : terre de la maison de Ptah. Usufruit versé depuis six ans à la veuve… » Le reste de l’éclat est brisé.', 'Les archives']
  };
  const HUB_S = [
    { t: '« Raconte-moi ta nuit. »', une: 'q_nuit', v: 's_nuit' },
    { t: '« Le repas d’Ipy, c’est toi qui l’as porté ? »', une: 'q_liv', v: 's_liv' },
    { t: '« Comment tiens-tu les heures ? »', si: 'p:clepsydre', une: 'q_clep', v: 's_clep' },
    { t: '« Le bouchon de la jarre, il était comment ? »', si: 'p:bouchon', une: 'q_bouchon', v: 's_bouchon' },
    { t: '« Et la chanteuse, Néferet ? Tu ne l’as pas notée à la sortie. »', si: 'p:registre_porte', une: 'q_nef', v: 's_nef' },
    { t: '« Ipy avait des ennemis ? »', une: 'q_enn', v: 's_enn' },
    { t: 'L’observer de près', ton: 'Chercher les détails', une: 'obs_senou', obs: 'senou', v: 's_hub' },
    { t: '« Parlons de ton poste de garde. »', ton: 'Confronter', si: 'p:poste_senou&!f:senou_ferme&!p:senou_endormi&f:q_nuit', v: 's_poste' },
    { t: 'Le laisser', ton: 'Partir', v: 's_fin' }
  ];
  const N = {
    /* ---------------- Senou ---------------- */
    s_debut: { d: [['senou', 'Halte. Le temple est fermé. Personne n’entre avant le retour de l’intendant.', 'ferme'], ['nakht', 'Le vizir m’envoie. Ouvre tes yeux, soldat, tu verras son sceau.', 'calme'], ['senou', '… Nakht ? Nakht le scribe ? Celui du tribunal ? Je croyais qu’on t’avait brisé la palette.', 'inquiet']], choix: [
      { t: '« On me l’a brisée. Et j’avais mérité pire. »', ton: 'Dire la vérité', fx: ['c:senou+1', 't:humain+1'], v: 's_vrai' },
      { t: '« Mon passé ne regarde que moi. Laisse-moi passer. »', ton: 'Couper court', fx: ['c:senou-1', 't:dur+1'], v: 's_sec' },
      { t: 'Montrer le sceau du vizir, sans un mot.', ton: 'Se taire', fx: ['t:rigueur+1'], v: 's_muet' }] },
    s_vrai: { d: [['senou', 'J’ai vu partir Iry, tu sais. Le cordonnier. Il est passé par ma porte, la corde au cou, le jour où tu as lu ton rapport.', 'triste'], ['nakht', 'Je sais. J’étais derrière lui.', 'triste'], ['senou', 'Au moins, toi, tu ne détournes pas les yeux. Entre. Ipy est aux archives. On n’a touché à rien.', 'calme']], v: 's_consigne' },
    s_sec: { d: [['senou', 'Comme tu voudras, scribe. J’ai salué des hommes plus grands que toi, et ils disaient bonjour.', 'ferme'], ['', 'Il s’écarte d’un pas. Pas de deux.']], v: 's_consigne' },
    s_muet: { d: [['senou', '(Il retourne le sceau entre ses doigts, longtemps.) C’est bien le sien. Alors entre. Ipy est aux archives.', 'calme']], v: 's_consigne' },
    s_consigne: { d: [['senou', 'Les archives, c’est le premier bâtiment au fond, à gauche, quand on a passé la statue de Ptah. L’adjoint Pentaour t’attend. Il tourne en rond.', 'calme'], ['', 'Vingt ans que je n’avais pas entendu mon nom ici sans qu’on baisse la voix.']], fx: ['f:entre'], v: 's_hub' },
    s_retour: { si: [['f:senou_ferme', 's_ferme_hub']], d: [['senou', 'Te revoilà.', 'calme']], v: 's_hub' },
    s_hub: { si: [['f:senou_ferme', 's_ferme_hub']], choix: HUB_S },
    s_nuit: { d: [['senou', 'J’ai veillé à mon poste toute la nuit, sans fermer l’œil. Aucune ombre n’a passé.', 'ferme'], ['', 'Il a répondu trop vite. Les vieux soldats font ça quand ils ont répété.']], choix: [
      { t: '« Vingt ans de porte, Senou. Personne ne te demande d’être de pierre. »', ton: 'Apaiser', fx: ['c:senou+1', 't:humain+1'], v: 's_nuit_doux' },
      { t: '« Tu mens. »', ton: 'Accuser', fx: ['c:senou-2', 't:dur+1', 'f:senou_ferme'], v: 's_nuit_dur' },
      { t: '« Bien. J’écris : toute la nuit, sans fermer l’œil. Tu confirmes ? »', ton: 'Le prendre au mot', fx: ['t:rigueur+1', 'f:senou_signe'], v: 's_nuit_note' }] },
    s_nuit_doux: { d: [['senou', '(Il frotte son pouce contre le bois du bâton.) … On en reparlera. Pas maintenant.', 'triste']], v: 's_hub' },
    s_nuit_dur: { d: [['senou', 'Vingt ans. Vingt ans que je tiens cette porte, et c’est un scribe chassé qui vient me dire que je mens.', 'ferme'], ['senou', 'Tu veux savoir ce qui s’est passé cette nuit ? Demande aux murs. Moi, j’ai fini.', 'ferme'], ['', 'Je connais ce visage-là. Il ne dira plus rien. Ni demain, ni au tribunal.']], fin: 1, alerte: 'Senou ne te parlera plus.' },
    s_nuit_note: { d: [['senou', 'Je… Oui. Écris-le.', 'inquiet'], ['', 'Il regarde mon pinceau comme on regarde un serpent. Une parole écrite, on ne la reprend pas.']], v: 's_hub' },
    s_liv: { d: [['senou', 'À la 1re heure de la nuit, j’ai fermé la porte du temple. Puis la jarre du scribe en chef à la réserve à bière, et le pain au four. À la 2e heure, je lui ai tout porté.', 'calme'], ['senou', 'Il m’a dit : « Scelle-moi, je ne veux voir personne avant l’aube. » J’ai scellé du chacal. Comme un bon soldat.', 'triste']], fx: ['p:senou_livraison'], v: 's_liv2' },
    s_liv2: { d: [['nakht', 'Il avait peur ?', 'calme'], ['senou', 'Ipy ? Non. Il avait du travail. Je l’ai vu sourire. Ça, je ne l’avais jamais vu.', 'calme']], v: 's_hub' },
    s_clep: { d: [['senou', 'Je la remplis au coucher du soleil et je lis l’heure à voix haute, à chaque heure. Vingt ans que les gens du temple s’endorment sur ma voix.', 'calme'], ['nakht', 'Et cette nuit, tu as crié toutes les heures ?', 'calme'], ['senou', '… Il y avait du vent.', 'inquiet']], fx: ['f:heures'], v: 's_hub' },
    s_bouchon: { d: [['senou', 'Collant, oui. L’argile n’avait pas pris. J’ai cru que le gamin l’avait réparé. Au moment de la remettre à Ipy, elle avait durci.', 'calme']], fx: ['p:bouchon_durci'], v: 's_hub' },
    s_nef: { d: [['senou', 'Non. Elle a chanté l’hymne du soir et je ne l’ai pas vue passer la porte. J’étais bien éveillé à ce moment-là, je l’aurais notée.', 'calme'], ['nakht', '« À ce moment-là. »', 'ironie'], ['senou', '(Il se mord la lèvre.)', 'inquiet']], fx: ['f:lapsus'], v: 's_hub' },
    s_enn: { d: [['senou', 'Des jaloux, Seigneur. Le scribe Mérou rageait de ne pas être promu. Et Khay jurait dans la cour hier. Mais jurer, ce n’est pas tuer. Moi, j’ai tué. À Qadesh. On ne jure pas, on se tait.', 'triste']], v: 's_hub' },
    s_poste: { d: [['nakht', 'Une natte tiède. Une couverture roulée en oreiller. Un pot de bière de dattes. C’est confortable, une nuit de garde.', 'calme'], ['senou', '(Il ne répond pas. Sa main se resserre sur le bâton.)', 'inquiet']], choix: [
      { t: '« Je ne l’écrirai pas. Mais j’ai besoin de savoir quand. »', ton: 'Promettre le silence', si: '!f:senou_signe', fx: ['t:humain+1', 'c:senou+1', 'f:promesse_senou'], v: 's_aveu' },
      { t: '« Une vérité, Senou. La dernière fois qu’on ne m’a pas tout dit, un innocent est mort aux carrières. »', ton: 'Parler d’Iry', si: 'f:o_senou_dormi|c:senou>0', fx: ['t:humain+1'], v: 's_aveu' },
      { t: '« Tu as signé, soldat. Faux témoignage devant le vizir : cent coups. »', ton: 'Menacer', si: 'f:senou_signe', fx: ['t:dur+2', 'c:senou-2', 'f:senou_ferme'], v: 's_aveu_force' },
      { t: '« Tu dormais. Tu buvais et tu dormais pendant qu’il mourait. »', ton: 'Frapper', fx: ['t:dur+1', 'c:senou-2', 'f:senou_ferme'], v: 's_frappe' }] },
    s_aveu: { d: [['senou', 'Une cruche de bière de dattes, la fatigue… Je me suis assoupi, après la 3e heure. Un moment. Peut-être plus.', 'triste'], ['senou', 'Mais la porte des archives est restée scellée, Nakht ! Le chacal était entier. Le scellé est la preuve.', 'inquiet'], ['', 'Il l’a dit comme une prière. J’ai répondu que je le croyais. C’était presque vrai.']], fx: ['p:senou_endormi'], v: 's_hub', alerte: 'Senou s’en souviendra.' },
    s_aveu_force: { d: [['senou', '… J’ai dormi. Après la 3e heure. Voilà. Tu l’as, ton aveu, il est écrit, il est signé.', 'triste'], ['senou', 'Iry non plus, tu ne lui avais pas laissé le temps.', 'ferme'], ['', 'J’ai eu ce que je voulais. Et je viens de perdre le seul homme du temple qui m’avait salué.']], fx: ['p:senou_endormi'], fin: 1, alerte: 'Senou ne te parlera plus.' },
    s_frappe: { d: [['senou', 'Sors de mon poste.', 'ferme'], ['', 'Pas un cri. C’est pire. La porte vient de se fermer, et celle-là n’a pas de scellé à briser.']], fin: 1, alerte: 'Senou ne te parlera plus.' },
    s_ferme_hub: { d: [['senou', '(Il regarde droit devant lui, vers la ville.)', 'ferme']], fin: 1 },
    s_fin: { d: [['senou', 'Si tu cherches quelqu’un, je suis là. Je suis toujours là.', 'calme']], fin: 1 },
    /* ---------------- Pentaour ---------------- */
    p_debut: { d: [['pentaour', 'Enfin ! Le vizir m’avait promis un enquêteur. Il m’envoie… toi.', 'ferme'], ['nakht', 'Il devait être à court d’enquêteurs.', 'ironie'], ['pentaour', 'L’intendant Ramosé rentre après-demain. Il me faut un nom avant. Khay s’est querellé avec Ipy hier, devant vingt témoins. C’est clair, non ?', 'inquiet']], choix: [
      { t: '« Clair comme le procès d’Iry. Laisse-moi travailler. »', ton: 'Refuser', fx: ['t:rigueur+1'], v: 'p_refus' },
      { t: '« Je te dirai ce que je trouve, à toi le premier. »', ton: 'Promettre', fx: ['c:pentaour+1', 'f:promesse_pentaour'], v: 'p_promet' },
      { t: '« Tu es bien pressé d’avoir un coupable, Pentaour. »', ton: 'Retourner la question', fx: ['c:pentaour-1', 't:dur+1'], v: 'p_presse' }] },
    p_refus: { d: [['pentaour', '(Il baisse les yeux vers la natte, puis les relève aussitôt.) … Fais. Mais fais vite.', 'triste']], v: 'p_hub' },
    p_promet: { d: [['pentaour', 'Bien. C’est tout ce que je demande.', 'calme'], ['', 'Une promesse de plus. J’en ai fait une à la femme d’Iry, autrefois.']], v: 'p_hub', alerte: 'Pentaour s’en souviendra.' },
    p_presse: { d: [['pentaour', 'Prends garde, scribe. Je peux écrire au vizir, moi aussi.', 'ferme']], v: 'p_hub', alerte: 'Pentaour s’en souviendra.' },
    p_retour: { d: [['pentaour', 'As-tu un nom ?', 'inquiet']], v: 'p_hub' },
    p_hub: { choix: [
      { t: '« Raconte-moi l’ouverture de la salle. »', une: 'qp_ouv', v: 'p_ouv' },
      { t: '« Quel homme était Ipy ? »', une: 'qp_ipy', v: 'p_ipy' },
      { t: '« Qui lui portait son repas ? »', si: 'p:plateau&!p:senou_livraison', une: 'qp_repas', v: 'p_repas' },
      { t: '« Qui pouvait lui en vouloir ? »', une: 'qp_enn', v: 'p_enn' },
      { t: 'L’observer de près', ton: 'Chercher les détails', une: 'obs_pentaour', obs: 'pentaour', v: 'p_hub' },
      { t: '« Tu l’aimais bien. »', ton: 'Toucher juste', si: 'f:o_pentaour_peine', une: 'qp_peine', fx: ['c:pentaour+1', 't:humain+1'], v: 'p_peine' },
      { t: '« Il est à quoi, ce coffret ? »', si: 'f:vu_coffret&!p:ostracon', une: 'qp_coffret', v: 'p_coffret' },
      { t: 'Le laisser', ton: 'Partir', v: 'p_fin' }] },
    p_ouv: { d: [['pentaour', 'À l’aube, Senou a frappé ; pas de réponse. J’ai regardé le scellé du chacal : intact, l’empreinte nette, la corde non coupée. Nous l’avons brisé ensemble.', 'calme'], ['pentaour', 'Ipy gisait sur sa natte, déjà froid. Je le jure devant Maât : personne n’a ouvert cette porte pendant la nuit.', 'triste']], fx: ['p:ouverture'], v: 'p_hub' },
    p_ipy: { d: [['pentaour', 'Précis, et seul. Il restait aux archives pendant que les autres s’asseyaient dans la cour. Je l’ai rarement entendu rire.', 'triste']], v: 'p_hub' },
    p_repas: { d: [['pentaour', 'Senou, chaque soir. Sa jarre, son pain, et le scellé derrière lui : Ipy l’exigeait. L’heure ? Je ne sais pas, j’étais rentré.', 'calme']], fx: ['p:livraison_pentaour'], v: 'p_hub' },
    p_enn: { d: [['pentaour', 'Khay s’est querellé avec lui hier devant les ouvriers, à propos des mesures de grain. Mérou a lancé qu’Ipy ne profiterait pas longtemps de son titre. Quant au marchand Abi, certains murmurent qu’il vend des drogues.', 'calme'], ['nakht', 'Ça fait beaucoup de « certains ».', 'ironie']], v: 'p_hub' },
    p_peine: { d: [['pentaour', '(Un long silence.) Il me corrigeait mes comptes, le soir, sans jamais le dire à personne. Sans lui, je ne serais pas adjoint.', 'triste'], ['pentaour', 'Hier, il m’a dit : « Demain, j’aurai quelque chose à te montrer. Quelque chose de vieux. » J’ai répondu que j’étais occupé.', 'triste']], fx: ['f:vieux'], v: 'p_hub', alerte: 'Pentaour s’en souviendra.' },
    p_coffret: { d: [['pentaour', 'Son coffret. Il y gardait ses brouillons. Quatre disques, quatre signes. Il oubliait tout sauf ses chiffres, alors il notait partout de quoi se souvenir.', 'calme']], v: 'p_hub' },
    p_fin: { d: [['pentaour', 'Après-demain, Nakht. Après-demain.', 'inquiet']], fin: 1 },
    /* ---------------- La porte : examiner ---------------- */
    e_registre_porte: { d: [['', 'Une écriture de soldat : droite, sans un mot de trop. Khay, Abi, la fermeture. Et une absence, au milieu de la page, que Senou a laissée là honnêtement : à la 12e heure, Néferet n’est pas notée à la sortie.']], fx: ['p:registre_porte'], fin: 1 },
    e_clepsydre: { d: [['', 'L’eau s’en va par un trou gros comme un grain d’orge, et la nuit s’en va avec. Senou la remplit au coucher du soleil et lit l’heure à voix haute. Encore faut-il que quelqu’un la lise.']], fx: ['p:clepsydre'], fin: 1 },
    e_poste: { d: [['', 'La natte est encore tiède. Un pot de bière de dattes aux trois quarts vide. Une couverture roulée en oreiller. Quelqu’un a bu, puis s’est étendu.']], fx: ['p:poste_senou'], fin: 1 },
    /* ---------------- Les archives : examiner ---------------- */
    e_corps: { d: [['', 'Ipy. Je l’ai croisé cent fois sans lui parler. Il est étendu face contre terre. Pas de sang, aucune marque au cou. Un peu de vomi. Les lèvres fendillées comme une terre sans crue, et des pupilles… immenses.'], ['', 'Un mort demande toujours la même chose. Iry aussi me l’avait demandée, et il était encore vivant.']], fx: ['p:corps'], choix: [
      { t: 'Remonter le drap sur ses épaules.', ton: 'Un geste', fx: ['t:humain+1'], v: 'e_corps_a' },
      { t: 'Noter, et passer à la suite.', ton: 'Un métier', fx: ['t:rigueur+1'], v: 'e_corps_b' }] },
    e_corps_a: { d: [['', 'Pentaour m’a vu faire. Il a tourné la tête vers le mur.']], fx: ['c:pentaour+1'], fin: 1 },
    e_corps_b: { d: [['', 'Les pupilles d’abord. Le reste viendra, ou ne viendra pas.']], fin: 1 },
    e_corps_re: { d: [['', 'Pas de blessure, pas de marque au cou. Les lèvres sèches, les pupilles dilatées. Il n’a rien de plus à me dire.']], fin: 1 },
    e_rapport: { si: [['!p:corps', 'e_rapport_non']], d: [['', 'Le rouleau du médecin Nebamon. « Pupilles dilatées, bouche brûlante et sèche, peau rouge, agitation puis sommeil profond. Ce sont les signes de la mandragore prise en grande quantité. »'], ['', '« Le pain : rien d’anormal. Au fond de la jarre de bière : odeur âcre de mandragore. »']], fx: ['p:rapport_medecin'], fin: 1 },
    e_rapport_non: { d: [['', 'Le rouleau du médecin. Non. Le mort d’abord, l’avis des autres ensuite. C’est dans l’autre sens que je me suis trompé, la dernière fois.']], fin: 1 },
    e_scelle: { d: [['', 'Les morceaux du scellé, là où ils sont tombés. L’empreinte du chacal est nette, complète, sans grattage ni double pose. La corde était nouée et cachetée, jamais coupée.'], ['', 'Un beau scellé. J’ai fait condamner un homme sur un beau scellé.']], fx: ['p:scelle'], fin: 1 },
    e_fenetre: { d: [['', 'Une fente haute, large d’une main, fermée d’un treillis de pierre. Aucun enfant n’y passerait. La poussière du rebord est intacte. La lumière entre. Rien d’autre.']], fx: ['p:fenetre'], fin: 1 },
    e_plateau: { d: [['', 'Un pain à moitié mangé. Une coupe. Une jarre marquée du signe de la palette, celle du scribe en chef, presque vide. Son bouchon manque : il a dû rouler.']], fx: ['p:plateau'], fin: 1 },
    e_bouchon: { d: [['', 'Le bouchon de la jarre, cassé en deux. Dans l’argile, l’épi d’orge, le sceau de la brasserie. Je le tourne vers la lumière. L’épi est là deux fois, légèrement décalé.']], fx: ['p:bouchon'], fin: 1 },
    e_registre: { d: [['', 'Le registre des dotations, déroulé sous la lampe. Une ligne a été grattée à la pierre ponce, puis réécrite. L’encre est encore fraîche, et c’est la main d’Ipy : « Dotation du ka de Ptahmose, scribe : une aroure, parcelle de l’Étang. »']], fx: ['p:registre'], choix: [
      { t: 'Approcher la lampe, de biais.', si: '!p:registre_lumiere', v: 'e_lumiere' }, { t: 'Le laisser.', v: null }] },
    e_lumiere: { d: [['', 'La lumière rase le papyrus et le grattage devient un relief. Sous la ligne neuve, l’ancienne remonte : « …trois aroures, parcelle du Canal ; usufruit à l’épouse du défunt, chargée de son culte. » L’encre est brune. Elle a des années.'], ['', 'Un scribe qui gratte, c’est un scribe qui ment, ou qui répare. J’ai été les deux.']], fx: ['p:registre_lumiere'], fin: 1 },
    e_visiteurs: { d: [['', 'La tablette des visiteurs. Jour 19 : Khay à la 6e heure, Hori à la 8e, Mérou à la 9e, qui a lu un rouleau médical sur les maux d’entrailles. Personne d’autre.'], ['', 'Et tout en bas, à l’encre rouge, un pense-bête : « Pour mon coffret, si ma mémoire flanche. Un : celui qui compte les jours. Deux : celui qui veille sur la nuit des morts. Trois : ce qui remplit les greniers. Quatre : celui qui nous apprit à écrire. »']], fx: ['p:visiteurs', 'p:memento'], fin: 1 },
    e_rayons: { d: [['', 'Cinq étages de rouleaux, rangés par année, puis par champ, puis par défunt. Un seul casier est vide : celui du registre resté sur la table.']], fin: 1 },
    e_coffret_ok: { d: [['', 'Un déclic, sec comme un os. Dedans, un seul objet : un éclat de calcaire griffonné en hâte. « Parcelle du Canal, trois aroures, attribuées à tort au culte de Ptahmose. Cadastre royal : terre de la maison de Ptah. Usufruit versé depuis six ans à la veuve… »'], ['', 'Le reste est brisé. Il l’avait mis sous clé. Il savait donc que ça valait quelque chose.']], fx: ['p:ostracon'], fin: 1 },
    e_coffret_vide: { d: [['', 'Le coffret est ouvert, et vide. J’ai l’éclat de calcaire sur moi.']], fin: 1 },
    /* ---------------- divers ---------------- */
    intro: { d: [['', 'Memphis, an 26 de Ramsès. Deuxième mois de Peret, vingtième jour.'], ['', 'J’étais scribe au tribunal du vizir. Il y a cinq ans, j’ai rédigé le rapport qui a envoyé Iry, un cordonnier, aux carrières de Tourah. Il était innocent. Quand on l’a su, il était mort.'], ['', 'On m’a brisé la palette devant tout le monde. Je l’ai gardée, en morceaux.'], ['', 'Cette nuit, Ipy, scribe en chef du temple de Ptah, est mort dans une salle scellée. Le vizir m’a fait chercher à l’aube. Il n’a dit qu’une phrase : « Cette fois, sois sûr. »']], fin: 1 },
    fin: { d: [['', 'La réserve, les scribes, les greniers, le jardin du lac : derrière chaque porte, quelqu’un attend que je parte. Je ne vais pas partir.'], ['', 'Fin de l’essai. Le reste du temple ouvrira dans la version complète. Tu peux continuer à te promener et à fouiller.']], fin: 1 }
  };
  /* ---- lieux peints : zones [x, y, largeur, hauteur], arrêt en x ---- */
  const LIEUX = {
    porte: { nom: 'La porte du temple', depart: 700, sol: 752, gens: [{ id: 'senou', x: 960, debut: 's_debut', suite: 's_retour', deja: 'f:entre' }], feux: [[1070, 578, .95]], zones: [
      { id: 'poste', nom: 'Le poste de garde', z: [90, 580, 420, 140], x: 520, n: 'e_poste' },
      { id: 'registre_porte', nom: 'Le registre', z: [1236, 458, 134, 250], x: 1190, n: 'e_registre_porte' },
      { id: 'clepsydre', nom: 'La clepsydre', z: [1412, 540, 130, 176], x: 1385, n: 'e_clepsydre' }], sortie: 'Vers la cour' },
    archives: { nom: 'Les archives', depart: 1480, sol: 778, gens: [{ id: 'pentaour', x: 1290, debut: 'p_debut', suite: 'p_retour', deja: 'f:vu_pentaour' }], feux: [], zones: [
      { id: 'corps', nom: 'Ipy', z: [330, 655, 440, 85], x: 800, n: 'e_corps', re: 'e_corps_re' },
      { id: 'rapport', nom: 'Un rouleau', z: [245, 615, 100, 50], x: 330, n: 'e_rapport' },
      { id: 'plateau', nom: 'Le repas', z: [80, 575, 160, 95], x: 200, n: 'e_plateau' },
      { id: 'bouchon', nom: 'Un morceau d’argile', z: [222, 722, 56, 46], x: 300, n: 'e_bouchon', si: 'p:plateau' },
      { id: 'fenetre', nom: 'La fenêtre', z: [682, 88, 136, 84], x: 720, n: 'e_fenetre' },
      { id: 'rayons', nom: 'Les rayonnages', z: [66, 100, 530, 455], x: 420, n: 'e_rayons' },
      { id: 'coffret', nom: 'Un coffret', z: [792, 526, 120, 100], x: 850, coffret: 1 },
      { id: 'registre', nom: 'Le registre déroulé', z: [985, 488, 185, 56], x: 1070, n: 'e_registre' },
      { id: 'visiteurs', nom: 'La tablette', z: [1290, 235, 120, 166], x: 1390, n: 'e_visiteurs' },
      { id: 'scelle', nom: 'De l’argile brisée', z: [1415, 722, 135, 52], x: 1420, n: 'e_scelle' }], sortie: 'Vers la cour' }
  };
  /* ---- observer quelqu'un : [x, y, rayon, ce qu'on voit] dans le cadre 400 x 440 ---- */
  const OBS = {
    senou: { fond: 'fAube', humeur: 'inquiet', min: 3, details: { paille: [172, 72, 30, 'Des brins de paille dans les cheveux.'], joue: [152, 222, 26, 'Une marque tressée, imprimée sur la joue.'], yeux: [237, 181, 28, 'Des yeux rouges, gonflés.'], tache: [183, 400, 28, 'Une tache sucrée, poisseuse, sur le baudrier.'], cicatrice: [251, 142, 20, 'Une vieille cicatrice de lame. Qadesh, sans doute.'] },
      question: 'Que dit ce visage ?', conclusions: [['f:o_senou_veille', 'Il a veillé toute la nuit, et la fatigue l’a marqué.'], ['f:o_senou_dormi', 'Il a bu, et il a dormi sur sa natte.'], ['f:o_senou_pleure', 'Il a pleuré Ipy une partie de la nuit.']] },
    pentaour: { fond: 'fLampe', humeur: 'inquiet', min: 3, details: { sueur: [250, 214, 24, 'De la sueur, alors que la salle est fraîche.'], khol: [152, 210, 26, 'Le khôl a coulé, puis on l’a essuyé.'], yeux: [163, 180, 24, 'Son regard revient sans cesse vers la natte.'], bandeau: [200, 126, 26, 'Un bandeau d’or, bien droit. Il l’a remis en place ce matin.'], collier: [200, 380, 50, 'Un collier de cérémonie. On ne s’habille pas ainsi pour soi.'] },
      question: 'Que cache cet homme ?', conclusions: [['f:o_pentaour_peur', 'Il craint surtout pour sa place.'], ['f:o_pentaour_coupable', 'Il a quelque chose à se reprocher dans cette mort.'], ['f:o_pentaour_peine', 'Il a de la peine, et il en a honte.']] }
  };
  /* ---- déductions : deux pièces, puis TA conclusion. Le jeu ne dit pas si elle est juste. ---- */
  const DEDUC = [
    { id: 'clos', a: ['scelle', 'ouverture'], b: ['fenetre'], q: 'Une porte scellée, une fente dans le mur.', c: ['Le tueur est ressorti sans briser le scellé.', 'Personne n’est entré après la pose du scellé : ce qui l’a tué était déjà dans la pièce.', 'On lui a passé le poison par la fenêtre.'] },
    { id: 'bu', a: ['rapport_medecin'], b: ['plateau'], q: 'De la mandragore, un repas entamé.', c: ['Le poison était dans la bière.', 'Le poison était dans le pain.', 'Le repas n’a rien à voir : il a été empoisonné ailleurs.'] },
    { id: 'jarre', a: ['bouchon'], b: ['plateau', 'bouchon_durci'], q: 'Un bouchon frappé deux fois du même sceau.', c: ['Un brasseur maladroit a tapé deux fois.', 'La jarre a été rouverte, puis rescellée avec le vrai sceau.', 'Le sceau est une imitation.'] },
    { id: 'ligne', a: ['registre', 'registre_lumiere'], b: ['ostracon'], q: 'Trois aroures devenues une.', c: ['Ipy falsifiait le registre à son profit.', 'Ipy corrigeait une vieille erreur, et quelqu’un allait y perdre.', 'Ipy a été forcé de réécrire cette ligne.'] },
    { id: 'garde', a: ['poste_senou', 'senou_endormi'], b: ['registre_porte', 'clepsydre'], q: 'Une nuit de garde, et ce qu’il en reste.', c: ['La garde a dormi : après la 3e heure, personne ne surveillait la cour.', 'Senou a tout vu et se tait pour protéger quelqu’un.', 'Senou a veillé, son registre le prouve.'] }
  ];
  /* ---- coffret : signes, ordre des disques de gauche à droite (nombre d'encoches), réponse par encoche ---- */
  const COFFRET = { signes: ['lotus', 'oeil', 'soleil', 'ibis', 'epi', 'chacal'], encoches: [3, 1, 4, 2], depart: [0, 1, 5, 4], reponse: { 1: 'soleil', 2: 'chacal', 3: 'epi', 4: 'ibis' },
    aide: ['Les disques portent des encoches, et elles ne se suivent pas de gauche à droite.', 'Ipy pensait en scribe : des dieux, des champs, et un maître qui n’avait pas une tête d’homme.'] };
  /* ---- carte ---- */
  const FERMES = {
    culte: 'Le rite du matin a commencé. On n’interrompt pas un dieu qui s’éveille.', vie: 'La Maison de Vie est close. Les médecins sont auprès du vieil Ankh.', greniers: 'Des voix, des sacs qu’on traîne. La porte est barrée : Khay compte, et ne veut pas être dérangé.', reserve: 'Fermé à clé. Une petite voix, derrière : « Je n’ai pas le droit, Seigneur ! »', scribes: 'Huit enfants récitent en chœur. J’attendrai la fin de la leçon.', cuisines: 'Une chaleur de four et une odeur de pain. Personne n’a le temps pour un scribe sans palette.', purification: 'Les prêtres se purifient. Je ne suis pas assez propre pour entrer.', chanteuses: 'Un chant, très bas, et qui s’arrête quand je pose la main sur la porte.'
  };
  const PASSANTS = [
    { i: 'pretre', x: 18, y: 11, r: 3, t: ['Que Ptah t’accorde des yeux, puisque tu viens regarder.', 'Nous brûlerons de l’encens pour Ipy pendant soixante-dix jours.'] },
    { i: 'pretre2', x: 28, y: 9, r: 3, t: ['Une mort dans la maison du dieu. Il faudra tout laver, du seuil jusqu’au toit.'] },
    { i: 'jardinier', x: 11, y: 24, r: 2, t: ['Marche sur l’allée, pas sur mes fleurs.', 'Le jardin voit tout. Il ne répète rien. Moi non plus.'] },
    { i: 'enfant', x: 35, y: 22, r: 4, t: ['C’est toi, le scribe à la palette cassée ?', 'Je peux la voir ?'] },
    { i: 'ouvrier', x: 32, y: 8, r: 2, t: ['Khay ? Il crie depuis qu’il a une bouche. Ça ne veut rien dire.'] },
    { i: 'servante', x: 38, y: 17, r: 2, t: ['Du pain frais, Seigneur ? Non ? Plus personne n’a faim, ici, ce matin.'] },
    { i: 'scribe', x: 10, y: 12, r: 2, t: ['Ipy m’a fait recopier la même ligne quarante fois. Je donnerais cher pour la quarante et unième.'] },
    { i: 'chanteuse', x: 16, y: 20, r: 1, t: ['On ne chantera pas ce soir. C’est la première fois.'] },
    { i: 'garde', x: 7, y: 8, r: 0, t: ['Les archives sont là. Je garde la porte. Un peu tard, je sais.'] },
    { i: 'ouvrier', x: 15, y: 36, r: 3, t: ['On dit que l’intendant rentre après-demain. On dit aussi que tu n’as jamais eu de chance.'] }
  ];
  const TRAITS = {
    humain: ['Compassion', 'J’ai appris à écouter avant d’écrire. C’est venu tard.'], rigueur: ['Rigueur', 'Les faits, l’ordre des faits, et ma bouche fermée. Ça tient debout.'], dur: ['Dureté', 'J’obtiens ce que je veux. Je connais le prix, un autre l’a payé.'], '': ['', 'Je ne sais pas encore quel homme va sortir d’ici.']
  };
  /* espaces insécables devant la ponctuation haute et dans les guillemets */
  const insec = o => { for (const k of Object.keys(o)) if (typeof o[k] === 'string') { if (/[«»?!:;]/.test(o[k]) && /[ ]/.test(o[k])) o[k] = o[k].replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1'); } else if (o[k] && typeof o[k] === 'object') insec(o[k]); };
  [GENS, PIECES, N, OBS, DEDUC, COFFRET.aide, FERMES, PASSANTS, TRAITS].forEach(insec);
  return { GENS, PIECES, N, LIEUX, OBS, DEDUC, COFFRET, FERMES, PASSANTS, TRAITS };
})();
if (typeof module !== 'undefined') module.exports = Donnees;
