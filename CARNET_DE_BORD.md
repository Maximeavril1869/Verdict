# Carnet de bord — Verdict

Journal des opérations, du plus récent au plus ancien. À relire pour savoir où en est le projet.

## État actuel

- Version en ligne : **2.0.1** (enquête complète en balade)
- Saison 1 (Antiquité) : 1 affaire, *Le scellé de Ptah* (Memphis, vers 1254 av. J.-C.). Saisons 2 à 6 : à écrire.
- En attente de retours de test sur les interrogatoires (voir « Points ouverts »).

## Journal

### 2026-11-15 — v1.0.3
- Écran « Accuser » : la section « 4 · Les trois preuves » (redondante) est supprimée. Chaque preuve se choisit sous son choix (coupable, mobile, méthode).
- Les hypothèses de mobile et de méthode n'apparaissent qu'au fil des pièces trouvées.
- Interrogatoires : nouveau bouton « Parler de quelqu'un » (avis de chaque personne sur les autres, y compris la victime).
- Vérificateur de l'auteur : aucune erreur, 3 avertissements.
- Publication sur `main`.

### 2026-11-15 — v1.0.2 et avant
- Création du jeu : moteur, interface iPad/iPhone, première affaire, carnet, accusation exigeante, indices optionnels, rejeu sans indice, signalement d'incohérence.
- Ajout de la mention « Tous droits réservés » (LICENSE et README).

## Points ouverts

- Interrogatoires jugés peu fournis par le testeur : 4 questions au départ, peu de questions annexes trouvées. Les questions verrouillées ne sont pas signalées au joueur. À trancher : signaler les verrous, ajouter des questions, ou les deux.
- Faut-il aussi dévoiler progressivement la liste des suspects dans « Accuser » ?

## 2026-11-29 — 1.1.0 : nouvelle identité visuelle « Papier sombre » (mode sombre)

- Palette B : fond #1C1814, surfaces #2A241D / #342C23, bordures #3A3228, texte #F2E8D8, texte secondaire #A89880, accent #F08A4B.
- Polices : Iowan Old Style / Palatino (inchangé) (polices système d'iOS, aucune police chargée depuis le réseau : l'app reste locale et hors ligne).
- Couleurs : bloc `:root` de `css/style.css` (`--bg`, `--panel`, `--ink`, `--gold`…).
- Les cartes parchemin claires deviennent des surfaces sombres (texte clair) ; l'or devient l'orange de la palette. Les boutons orange gardent un texte foncé.
- Vérifié par captures navigateur (390×844, mode sombre) : aucune erreur de script. Rendu réel sur iPhone / iPad Pro à valider par l'auteur.

## 2026-12-23 — 1.1.1 : correction du cache hors ligne

1. Cause : tous les jeux partagent la même adresse GitHub Pages, donc le même espace de caches. À l'activation, `sw.js` effaçait tous les caches sauf le sien, y compris ceux des autres applications, qui ne s'ouvraient alors plus hors ligne.
2. `sw.js` n'efface plus que les caches dont le nom commence par `verdict-`.
3. `APP_VERSION` 1.1.1, `VERSION` v1.1.1.

## 2026-12-26 — 1.1.2 : plus de zoom au double appui

- Correction : un double appui zoomait l’écran sur iPhone. `touch-action: manipulation` posé sur tous les éléments, et garde sur `touchend` (le second appui est rejoué en clic).

## 2026-12-26 — 1.2.0 : essai « en balade »

Demande de Maxime : enquêter en se déplaçant, à la Blacksad. Il n'a pas terminé *Le scellé de Ptah* : **ne jamais lui dévoiler la solution**.

Décisions :
- L'affaire de Memphis est convertie et enrichie ; à terme la version en balade **remplace** la version par écrans (gardée tant que la conversion n'est pas complète).
- On se déplace sur une carte vue de dessus (pixels) ; on visite un lieu et on dialogue dans un décor peint vu de côté, avec grands portraits.
- Enquêteur : Nakht, un homme, ancien scribe du tribunal déchu ; son rapport a envoyé un innocent, Iry, aux carrières. Les choix font évoluer son caractère (compassion, rigueur, dureté).
- Les choix sont définitifs, mais l'affaire reste toujours résoluble. Observation de visages, déductions entre pièces, énigmes d'objets. Pas de filature.

Fait (dossier `balade/`) :
- Carte complète du temple, 11 passants, 10 portes dont 2 ouvertes : la porte (Senou) et les archives (Pentaour).
- Dialogues à conséquences, 2 observations, 5 déductions sans correction (le joueur conclut, le jeu ne dit pas si c'est juste), coffret à quatre disques, carnet, notes, sons synthétisés, sauvegarde automatique.
- Écart avec l'affaire d'origine : l'éclat de calcaire est maintenant dans le coffret ; le bouchon n'apparaît qu'après avoir vu le repas.

Vérifié : `node --test tests/balade.test.js` (9 sur 9) ; `tests/balade_e2e.py`, essai joué en entier sur iPad (paysage, portrait) et iPhone (portrait, paysage).
Non vérifié : vrai appareil, écoute des sons.

À suivre, après validation de l'essai par Maxime :
- Lieux restants : réserve à bière, maison des scribes, jardin du lac ; personnages Pa, Dedi, Hori, Néferet, Khay, Mérou, Abi ; accusation et fins ; puis remplacement de l'ancienne version.

## 2026-12-27 — 2.0.0 : l'enquête complète en balade

Essai 1.2.0 aimé par Maxime (« J'aime bien »), d'où la suite. **Il n'a pas encore résolu l'affaire : ne rien lui dévoiler.**

Fait :
- Sept lieux : réserve à bière (Pa), maison des scribes (Mérou), jardin du lac (Dedi), maison de purification (Hori), salle des chanteuses (Néferet), greniers (Khay), étal d'Abi. Restent fermés, sans rien d'utile : salle du culte, Maison de Vie, cuisines.
- Interrogatoires repris de l'affaire d'origine, plus, pour chacun : une entrée en matière à choix, un ton à trouver, une façon de tout perdre. Montrer une pièce sans rapport use la patience ; à la quatrième, la personne se ferme.
- Quatre nouvelles observations (Mérou, Néferet, Khay, Hori), ostracon à reconstituer, six déductions de plus, savoirs et trois indices dans le carnet.
- Accusation définitive (qui, pourquoi, comment, trois preuves), verdict, mot de la fin selon le caractère et les promesses de Nakht.
- L'accueil mène à la version en balade. L'ancienne n'apparaît plus que si une partie y était en cours.
- Une partie commencée dans l'essai se reprend.

Vérifié : `node --test tests/balade.test.js` (10 sur 10), dont 4 000 conversations au hasard et la preuve que l'affaire reste résoluble même si tout le monde se tait ; `tests/balade_e2e.py`, enquête complète sur quatre écrans jusqu'au verdict (bonne accusation et erreur judiciaire).
Non vérifié : vrai appareil, sons, difficulté ressentie.

À suivre : retours de Maxime ; supprimer le code de l'ancienne version ; prochaine affaire à écrire.

## 2026-12-27 — 2.0.1 : mise à jour fiable

- `sw.js` pouvait remplir le nouveau cache avec d'anciens fichiers gardés dix minutes par le navigateur : l'installation les redemande maintenant au serveur.
- L'écran titre se recharge tout seul quand une nouvelle version est prête.
