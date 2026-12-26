# Architecture — Verdict

Application web statique (PWA), sans build côté joueur, sans dépendance. Hébergée par GitHub Pages (branche `main`, racine).

## Arborescence

| Chemin | Rôle |
|---|---|
| `index.html`, `manifest.webmanifest`, `icons/` | Page d'entrée et installation sur l'écran d'accueil |
| `sw.js` | Service worker : cache hors connexion. Changer `VERSION` à chaque publication |
| `css/style.css` | Styles (iPad Pro 11" prioritaire, repli iPhone) |
| `js/core.js` | Noyau sans interface : SHA-256, règles de déblocage (`reqOk`, `sujetsDispo`, `confrontation`), évaluation de l'accusation (`evaluer`) |
| `js/app.js` | Interface : accueil, coque de l'enquête, 7 onglets, modales, réglages, signalement |
| `js/art.js` | Illustrations vectorielles (portraits, scènes) |
| `saisons/index.js` | Catalogue des saisons et affaires, chargées à la demande |
| `saisons/s1/affaire1.js` | Affaire compilée (vérité remplacée par des empreintes) |
| `auteur/` | Outils de l'auteur : source de l'affaire, compilateur (`build.mjs`), vérificateur (`verifier.mjs`) |

## Flux

Source de l'affaire (`auteur/`) → `build.mjs` → `saisons/s1/affaire1.js` → chargé par `app.js` → état de partie dans `localStorage` (préfixe `verdict:v1:`).

## Modèle d'une affaire

`intro`, `suspects`, `temoins`, `scenes` (zones cliquables), `indices` (pièces, avec conditions `requires`), `gens` (par personne : `sujets`, `confrontations`, `avis`), `savoirs`, `lieux` et `plan`, `aides` (indices optionnels), `accusation` (mobiles, méthodes, emplacements de preuves, fins), `solution` (empreintes).

## Écrans

Dossier · Scènes · Interroger · Savoirs · Pièces · Carnet (notes, chronologie, suspects) · Accuser.

## État de partie

`found`/`order` (pièces trouvées), `asked` et `talk` (interrogatoires), `notes`, `grid`, `snotes` (carnet), `hints`, `replay`, `attempts`, `status`, `draft` (accusation en cours).

## Publier une version

1. Mettre à jour `APP_VERSION` (`js/app.js`) et `VERSION` (`sw.js`).
2. Lancer `node auteur/verifier.mjs`.
3. Verser sur `main`. Sur l'appareil : Réglages → Mettre à jour.

## Identité visuelle (1.1.0, 2026-11-29)

Palette « Papier sombre » (mode sombre uniquement, iPhone et iPad Pro toujours en sombre).

| Rôle | Valeur |
|---|---|
| Fond | #1C1814 |
| Surfaces | #2A241D / #342C23 |
| Bordures | #3A3228 |
| Texte | #F2E8D8 |
| Texte secondaire | #A89880 |
| Accent | #F08A4B |

Emplacement : bloc `:root` de `css/style.css` (`--bg`, `--panel`, `--ink`, `--gold`…).
Polices : Iowan Old Style / Palatino (inchangé) (système iOS, rien n'est chargé depuis le réseau).

## Cache partagé entre applications

Toutes les applications du compte partagent la même origine GitHub Pages. `sw.js` ne doit donc effacer que ses propres anciens caches (préfixe `verdict-`), jamais ceux des autres.

## Tactile

Pas de zoom au double appui : style et garde dans le `<head>` de chaque page.

## Version « en balade » (jeu principal depuis la 2.0.0)

Dossier autonome `balade/`, servi par le même `sw.js`. Aucune bibliothèque.

| Chemin | Rôle |
|---|---|
| `balade/js/donnees.js` | Contenu : pièces, dialogues, lieux, observations, déductions, coffret, passants. Syntaxe des conditions et effets en tête de fichier |
| `balade/js/affaire.js` | Suite du contenu : reprend interrogatoires, pièces et accusation de `saisons/s1/affaire1.js`, ajoute rencontres, lieux, observations, déductions, épilogues |
| `balade/js/verdict.js` | Page « Accuser » et verdict (contrôle par `js/core.js`, solution en empreintes) |
| `balade/js/etat.js` | État de partie et règles, sans interface (testé avec Node) ; `localStorage` `verdict-balade:v1` |
| `balade/js/carte.js` | Vue de dessus : canevas, chemin en huit directions, passants |
| `balade/js/lieu.js` | Vue de côté : SVG, marche, zones à examiner, caméra |
| `balade/js/dialogue.js` | Dialogues, observation d'un visage, coffret |
| `balade/js/figures.js` | Personnages vectoriels : `profils` (lieux) et `bustes` (portraits, humeurs) |
| `balade/js/carnet.js`, `son.js`, `app.js` | Carnet, sons, enchaînement |
| `balade/js/carte_data.js`, `balade/img/` | **Produits** : ne pas modifier à la main |
| `auteur/balade/carte.py` | Peint `carte.png`, `dessus.png`, écrit `carte_data.js` |
| `auteur/balade/persos.py` | Planche `gens.png` ; `pix.py` : atelier de dessin repris d'Oracle |
| `auteur/balade/lieux.py` | Décors peints `l_<lieu>.webp` (SVG rendu par Chrome) |
| `tests/` | `balade.test.js` (logique), `balade_e2e.py` (parties complètes) |

Ajouter un lieu : une fonction dans `lieux.py`, une entrée dans `LIEUX` et ses nœuds dans `donnees.js`, retirer la porte de `FERMES`, ajouter les images à `sw.js`.
La version est à changer à trois endroits, contrôlés par les tests : `js/app.js`, `balade/index.html`, `sw.js`.

Personnages : `rencontre(id, …)` dans `affaire.js` crée les nœuds `<id>_debut`, `_hub`, `_retour`, `_muet`, `_fin` ; un fait `<id>_ferme` coupe définitivement le dialogue. `<id>_sur_<pièce>` est joué une fois après une confrontation.
L'ancien jeu par écrans (`js/app.js`, `css/`) ne sert plus que d'accueil et à finir une partie en cours.
