# HexGL — notes pour Claude

Jeu de course HTML5/WebGL statique (pas de build, pas de `package.json`). Voir `docs/architecture.md` pour la structure complète.

## Lancer le jeu

Serveur HTTP local, puis le driver du skill `run-hexgl` (voir `.claude/skills/run-hexgl/SKILL.md`) :

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Le jeu est à `http://127.0.0.1:8080/index.html`.

## Tests de non-régression

Suite QUnit 2.26.0 embarquée dans `formation/tests/` (pas de Node.js, pas de dépendance).

Commande (Windows, depuis n'importe où) :

```cmd
formation\tests\ci-chrome.bat
```

Commande (Linux, depuis la racine du dépôt) :

```bash
bash HexGL/formation/tests/ci-chrome.sh
```

Codes de retour : `0` tests réussis, `1` au moins une assertion en échec (voir `formation/tests/rapport_erreur.html`), `2` exécution impossible.

Vérifié : `ci-chrome.bat` (Windows, 19 tests, 34 assertions, 0 échec, code 0). `ci-chrome.sh` n'a pas été exécuté dans cette session.

Ouverture manuelle : `formation/tests/index.html` dans un navigateur.

Tests dans `formation/tests/browser-tests.js` :
- `bkcore.Utils` : `updateClass`, `getOffsetTop`, `getURLParameter`, `isTouchDevice`.
- `bkcore.Timer` : décomposition et formatage des temps (le format `ms` sur 4 caractères est figé), zéro-remplissage, chronomètre inactif et `start`/`pause`.
- `RaceData` : enregistrement par tick, export/import, interpolation pendant le replay.
- `Gameplay` : séquence du compte à rebours 0 → 4 aux seuils 1, 2, 3 et 4 s.
- Réglages de difficulté (`tweakShipControls`) : constantes casual et hard, godmode.

Les scripts chargés par la page de tests sont des fichiers existants du jeu (`Timer.js`, `Three.dev.js`, `RaceData.js`, `Gameplay.js`, `HexGL.js`). Aucun test ne lance le jeu ni n'utilise WebGL.

Ces tests figent le comportement actuel. Un refactoring qui change un format, une constante de gameplay ou le seuil du compte à rebours doit faire échouer la suite ; si le changement est voulu, mettre à jour le test dans le même commit.

Ne pas figer dans les tests le logo, les couleurs, les textes de l'écran d'accueil ou tout autre élément de branding : ils seront modifiés volontairement (ticket `formation/tickets/company-event.md`).

## Captures de référence

Dossier : `formation/tests/captures/`

- `ecran-accueil-reference.png` : écran d'accueil (menu), avant toute personnalisation.
- `jeu-en-cours-reference.png` : course en cours après le compte à rebours.

Ce sont des repères visuels, pas des comparaisons pixel à pixel. Les régénérer après une modification volontaire du branding. Commande (depuis la racine `HexGL/`, serveur lancé) :

```bash
HEXGL_SHOTS="$PWD/formation/tests/captures" node .claude/skills/run-hexgl/driver.mjs <<'EOF'
open
wait #start
shot ecran-accueil-reference
start
key ArrowUp 4500
shot jeu-en-cours-reference
quit
EOF
```

Le driver renomme les fichiers à partir du nom donné à `shot`. Vérifié : les deux captures ont été produites dans cette session.

## Anomalies connues (non corrigées, voir docs/architecture.md §8)

- Menu : après une valeur lue dans l'URL (`?quality=1`, `?hud=1`…), le clic sur l'option ne cycle pas correctement (concaténation de chaîne dans `launch.coffee`).
- `formation/.gitignore` : la règle du rapport QUnit est dans `HexGL/.gitignore` et ancrée à `/HexGL/…`, elle ne s'applique donc pas.
- `manifest.webapp` pointe vers `index-mobile.html`, absent du dépôt.

Ne pas corriger ces anomalies sans demande explicite : elles ne font pas partie du périmètre de non-régression.
