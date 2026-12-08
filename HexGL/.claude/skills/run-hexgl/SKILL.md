---
name: run-hexgl
description: Lancer, piloter, tester et prendre une capture d'écran de HexGL (jeu de course HTML5/WebGL statique). À utiliser pour "run", "start", "screenshot" HexGL ou lancer ses tests QUnit.
---

HexGL est un site statique (pas de build, pas de `package.json`). Chemins relatifs à `HexGL/` (là où se trouve `index.html`). Le driver sert les fichiers via un petit serveur Node, ouvre Chrome avec WebGL logiciel (SwiftShader), clique Start, attend le chargement, accélère et fait une capture. Testé sous Windows 11.

## Prérequis
- Node + `playwright` installé **globalement** (`npm i -g playwright`) ; Chrome installé (utilisé via `channel: 'chrome'`, aucun `playwright install` nécessaire).

## Lancer (chemin agent)
```bash
node .claude/skills/run-hexgl/driver.mjs hexgl.png 4 accueil.png
```
Arguments : PNG du jeu, secondes d'accélération (`ArrowUp`), PNG optionnel de l'écran d'accueil. Affiche `SPEED <n>` (vitesse de `hexGL.gameplay.shipControls.speed`) et `SHOT <chemin>` ; code retour 0 si la vitesse > 0. Durée ≈ 20-30 s.

## Tests QUnit
```bash
cmd //c "formation\tests\ci-chrome.bat"      # Git Bash ; en PowerShell : formation\tests\ci-chrome.bat
```
Attendu : `STATUT=TESTS_REUSSIS CODE=0`. Sinon `formation/tests/rapport_erreur.html` est généré (ignoré par git). Sous Linux : `bash formation/tests/ci-chrome.sh`.

## Gotchas
- Le `playwright` global attend un navigateur d'une révision précise (`chromium_headless_shell-1248` manquant) : utiliser `channel: 'chrome'` plutôt que le Chromium téléchargé.
- `require('playwright')` ne résout pas un module global : le driver passe par `createRequire(<npm root -g>)`.
- Sans GPU, WebGL fonctionne avec `--use-angle=swiftshader --enable-unsafe-swiftshader` ; `?quality=0` (LOW) allège le rendu.
- Le jeu ne démarre qu'après 2 clics (`#start` puis `#step-2`), chargement fini quand `#step-4` passe en `display:block`, puis ~5 s de compte à rebours avant que la vitesse monte.
- Dans Git Bash, une erreur « claude-xxxx-cwd: No such file » en fin de commande est un bruit de l'outil, pas du script ; se fier au `rc` du driver.
