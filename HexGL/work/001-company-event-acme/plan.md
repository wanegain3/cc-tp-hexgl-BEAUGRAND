# Plan 001 — Branding ACME de l'écran d'accueil HexGL

Spec : `work/001-company-event-acme/spec.md`. Architecture : `docs/architecture.md`. Plan validé, non implémenté.

## 1. Objectif

Faire de l'écran d'accueil `#step-1` un écran aux couleurs d'ACME : logo, message d'accueil et bouton « DÉMARRER LA COURSE » (spec §2). Le gameplay et le reste du parcours ne bougent pas. L'ensemble reste facile à retirer.

## 2. État actuel et architecture concernée

- **`index.html`** : `#step-1` contient `#global` (fond `bg.jpg` flouté, animé), `#title` (image `title.png`, animée) et `#menu`. Le menu contient `#start`, les réglages `#s-*` et `#s-credits`.
- **`css/multi.css`** :
  - Le menu utilise Bebas Neue, des bandes blanches translucides en dégradé SVG, un `scaleY(0.8)`, un texte bleu `#4190bb` et un survol orange `#f66439`.
  - Le bouton `#start` est orange.
- **`launch.js` (généré depuis `launch.coffee`)** :
  - Il lit `#start` et les `#s-*` par leur id et écrit leur `innerHTML`.
  - Sans WebGL, il remplace le texte de `#start` par « WebGL is not supported! ».
  - Ces ids restent intacts ; `launch.js` et `launch.coffee` ne sont pas modifiés.
- **Environnement** : Python 3.12 (commande `python`, car `python3` est le raccourci du Microsoft Store) et PHP 8.2 sont présents. Aucun plan ne dépend de Node.

## 3. Approche technique

On ajoute une couche de branding **par-dessus** l'existant, sans modifier `multi.css`, `launch.*` ni `bkcore/**` :

1. `branding/branding.js` contient toute la configuration (§5). Il pose les couleurs en variables CSS `--brand-*` sur `<html>` et expose `applyTexts()`, qui remplit textes et logo.
2. `branding/branding.css`, chargé après `multi.css`, surcharge uniquement les éléments de `#step-1`. Il lit uniquement `var(--brand-*)`, aucune couleur n'y est écrite en dur.
3. `index.html` reçoit le balisage du logo et du titre dans `#title`, plus les trois balises de chargement.

Pour retirer le branding, il suffit d'enlever ces trois balises dans `index.html`.

**Ordre de chargement, pour éviter un flash blanc** :
- `branding.js` est chargé dans le `<head>` : les couleurs sont posées avant le premier rendu.
- `applyTexts()` est appelé par un `<script>` d'une ligne en fin de `<body>`, juste avant `launch.js`. Après `launch.js`, le message « WebGL is not supported! » serait écrasé ; avant, `launch.js` garde le dernier mot.

## 4. Fichiers et modules impactés

| Fichier | Nature |
|---|---|
| `branding/branding.js` | **nouveau** : config, application des couleurs et des textes |
| `branding/branding.css` | **nouveau** : surcharges de `#step-1` |
| `branding/logo.png` | **nouveau** : copie de `formation/identite/logo.png` |
| `index.html` | modifié : `<link>`, `<script>` en head, balisage dans `#title`, appel `applyTexts()` |
| `formation/tests/index.html`, `formation/tests/browser-tests.js` | modifiés : chargement de `branding.js` et ajout de tests |
| `formation/tests/captures/ecran-accueil-acme.png` | **nouveau** : capture « après » |

**Non touchés** : `css/multi.css`, `launch.js`, `launch.coffee`, `bkcore/**`, `bkcore.coffee/**`, `libs/**`, `docs/**`. `cache.appcache` est déjà obsolète et reste tel quel.

## 5. Structure des données de branding

```js
window.BRANDING = {
  name: 'ACME',
  welcome: 'Bienvenue au ACME Racing Challenge',
  startLabel: 'DÉMARRER LA COURSE',
  logo: { src: 'branding/logo.png', alt: 'ACME' },
  colors: {
    bg: '#08090D', primary: '#7628FF', secondary: '#315BFF',
    accent: '#00C4E8', text: '#FFFFFF', surface: '#E6E8EE',
    logoBackdrop: '#FFFFFF'
  },
  applyColors: function (root) { /* root.style.setProperty('--brand-<clé>', valeur) */ },
  applyTexts: function (doc) { /* textContent et src uniquement */ }
};
```

Les fonctions reçoivent `root` et `doc` en paramètre pour être testables avec un faux DOM. Le global est `window.BRANDING` et non un sous-objet de `bkcore`, car on n'a pas vérifié si `Utils.js` écrase le namespace.

## 6. Décisions techniques principales

- **Un seul point de configuration** : seul `branding.js` contient des valeurs de marque ; le CSS les consomme.
- **Surcharge, pas édition**, de `multi.css` : diff petit et réversible.
- **Fond** : `#global` passe en `var(--brand-bg)`, avec `background-image: none` et `animation: none`.
- **Bloc logo + titre** :
  - Le logo est une `<img>` dont on ne fixe jamais largeur et hauteur ensemble : `max-width` et `max-height` en `vw` et `vh`, `width: auto`, `height: auto`. Aucune déformation.
  - Elle est posée sur un conteneur arrondi de couleur `logoBackdrop`, comme dans la charte.
  - Le titre `<h1>` utilise une pile système sans-serif en gras : aucune webfont.
  - `title.png` est masqué par `background: none`.
- **Menu** :
  - Bebas Neue est conservée pour les réglages (charte p. 3 : typographie existante conservée si lisible).
  - On supprime les bandes blanches, le `text-shadow` et le `scaleY`.
  - Le texte est en `#E6E8EE` ; survol et focus en cyan.
- **Bouton `#start`** : pastille violette `#7628FF`, texte blanc (contraste calculé ≈ 6:1, seuil 4,5:1).
- **WebGL absent** : le message du bouton reste en anglais, comportement existant conservé.
- **Pas de modification de `<title>`, `og:*` ni du favicon** (spec §7).

## 7. Risques et compatibilité

- **Autres écrans** : les sélecteurs de `branding.css` sont préfixés par les ids de `#step-1`. L'écran Credits masque `#step-1` et reste inchangé.
- **Transparence du logo** : non vérifiée. Le conteneur blanc rend le résultat correct dans les deux cas ; l'étape 1 vérifie le canal alpha.
- **`overflow: hidden` sur `body`** : sur un écran très bas (mobile en paysage), le contenu peut être coupé. Hors viewports de recette.
- **Hauteur de 640 px** : le menu occupe environ 220 px, il reste environ 330 px pour logo et titre. Le `max-height` du logo doit être calibré en conséquence.
- **Seuil `count >= 4`** dans `browser-tests.js` : fichier non relu. Les tests ajoutés ne doivent pas le casser ; à ouvrir à l'étape 1.
- **Navigateurs** : variables CSS et `textContent` sont supportés partout où WebGL tourne.

## 8. Stratégie de tests et de vérification

**Lancer le jeu** : `python -m http.server 8000` depuis `HexGL/`, ou `php -S localhost:8000`. Page : `http://localhost:8000/index.html?quality=0`.

**Tests automatiques** :
- `formation\tests\ci-chrome.bat` (documenté dans CLAUDE.md) doit continuer à renvoyer 0.
- Nouveaux tests QUnit sur `branding.js` : `welcome` est exactement la chaîne de la charte, les couleurs sont dans la palette, `applyColors` et `applyTexts` fonctionnent sur un faux DOM.
- Aucun test ne dépend de WebGL.

**Captures sans Node** : Chrome headless en ligne de commande (`--screenshot`, `--window-size`, `--use-angle=swiftshader --enable-unsafe-swiftshader`), une capture par viewport de la spec : 1024×640, 1920×1080, 390×844.

**Vérifications de la spec** :
- Proportions du logo : comparer taille affichée et taille naturelle (écart ≤ 1 %).
- Contraste : petit script Python sans dépendance calculant le ratio WCAG des paires utilisées.
- WebGL absent : Chrome avec `--disable-3d-apis`, message lisible.
- Credits et retour : à la main.

**Gameplay inchangé** :
- `git diff --stat` ne montre aucun fichier de `bkcore/**`, `bkcore.coffee/**` ni `launch.*`.
- Déroulé manuel : Start → aide → chargement → compte à rebours → vaisseau qui avance.
- Le driver du skill `run-hexgl` demande Node et Playwright ; il n'est pas un prérequis.

## 9. Plan d'implémentation en 3 petites étapes

Aucun commit pendant l'implémentation. Le commit sera réalisé après la validation finale.

**Étape 1 — Configuration, logo et tests (aucun effet visible)**
- Créer `branding/branding.js`, copier `logo.png` dans `branding/`, vérifier l'alpha du PNG.
- Charger `branding.js` dans la page de tests, ajouter les tests, relire `browser-tests.js` (seuil `count >= 4`).
- ✅ `ci-chrome` → code 0 ; `git status` ne montre que des nouveaux fichiers et les deux fichiers de tests.

**Étape 2 — Branchement visuel**
- Créer `branding/branding.css`.
- Modifier `index.html` : balises de chargement, balisage logo + titre, appel à `applyTexts()`.
- ✅ Capture à 1024×640 : logo, titre, bouton violet, fond sombre, plus de `title.png`. Captures à 1920×1080 et 390×844 sans défilement horizontal.
- ✅ `ci-chrome` toujours à 0.

**Étape 3 — Validation de bout en bout**
- Cas limites : WebGL absent, aller-retour Credits.
- Mesure du contraste et des proportions du logo.
- Course complète à la main.
- Capture finale `ecran-accueil-acme.png`.
- `git diff --stat` pour confirmer qu'aucun fichier de gameplay n'a bougé.
- ✅ Tous les critères d'acceptation de la spec sont cochés ; diff et capture présentés, sans commit.
