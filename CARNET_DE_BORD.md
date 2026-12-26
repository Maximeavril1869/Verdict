# Carnet de bord — Verdict

Journal des opérations, du plus récent au plus ancien. À relire pour savoir où en est le projet.

## État actuel

- Version en ligne : **1.0.3**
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
