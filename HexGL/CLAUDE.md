# HexGL

Jeu de course HTML5/WebGL statique (pas de build, pas de `package.json`). Architecture : `docs/architecture.md`.

## Tests (QUnit, sans Node)
- Windows : `cmd //c "formation\tests\ci-chrome.bat"` (Git Bash) ou `formation\tests\ci-chrome.bat` (PowerShell), depuis `HexGL/`.
- Linux : `bash formation/tests/ci-chrome.sh`.
- Codes de retour : `0` réussis, `1` échecs (voir `formation/tests/rapport_erreur.html`), `2` impossibles.
- Tests dans `formation/tests/browser-tests.js` ; scripts testés chargés dans `formation/tests/index.html` (Utils, Timer, Gameplay).
- Ne pas dépendre de WebGL dans les tests.

## Captures de référence
- `formation/tests/captures/ecran-accueil.png` et `jeu-en-cours.png` (état avant refactoring ; `?quality=0`, 1024×640).
- Régénérer : `node .claude/skills/run-hexgl/driver.mjs formation/tests/captures/jeu-en-cours.png 4 formation/tests/captures/ecran-accueil.png`
- Voir le skill `/run-hexgl` (`.claude/skills/run-hexgl/SKILL.md`) pour lancer le jeu.
