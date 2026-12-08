# Spec 001 — Personnalisation événementielle ACME de l'écran d'accueil HexGL

Sources : `formation/tickets/company-event.md` (besoin, source de vérité), `formation/identite/charte_graphique_acme.pdf` (v1.0, 09/2026) et `logo.png` (contraintes d'identité), `docs/architecture.md`.

Cette spec dit **quoi** et **comment valider**. Les choix de mise en œuvre (structure HTML/CSS, fichiers touchés, polices exactes, méthode de test) relèvent de `plan.md`.

## 1. Contexte et objectif

ACME utilise HexGL lors d'un événement d'entreprise. L'écran d'accueil actuel (`#step-1`) affiche l'identité HexGL / BKcore : fond flouté clair, image de titre « HexGL by BKcore », menu sur bandes blanches translucides, accents orange/bleu.

**Objectif** : l'écran d'accueil reflète l'identité ACME (logo, couleurs de la charte, nom, message d'accueil), **sans aucun changement de gameplay**.

## 2. Exigences fonctionnelles

- **EF1 — Logo** : le logo ACME fourni (`logo.png`) est visible sur l'écran d'accueil, entièrement, avec ses proportions d'origine, sans recoloration, ombre ni contour, et avec une marge libre autour d'au moins 5 % de sa largeur affichée.
- **EF2 — Couleurs** : l'écran d'accueil n'utilise que la palette de la charte.
  | Rôle | Couleur |
  |---|---|
  | Fond principal | Noir profond `#08090D` |
  | Accent marque | Violet `#7628FF` |
  | Accent digital | Bleu électrique `#315BFF` |
  | Accent secondaire | Cyan `#00C4E8` |
  | Texte / contraste | Blanc `#FFFFFF` |
  | Surfaces secondaires | Gris clair `#E6E8EE` |
  Le fond principal est uni `#08090D` : l'image de fond HexGL n'est plus affichée sur l'écran d'accueil. Le bouton de démarrage est violet `#7628FF` (comme la maquette de la charte) ; le dégradé événementiel `#7628FF → #315BFF` est autorisé mais non exigé.
- **EF3 — Nom de l'entreprise** : « ACME » est visible sur l'écran d'accueil (logo et message d'accueil).
- **EF4 — Message d'accueil** : l'écran affiche exactement « Bienvenue au ACME Racing Challenge » (citation littérale de la charte p. 4, y compris « au »), en titre sans-serif de graisse forte.
- **EF5 — Libellé de démarrage** : l'action de démarrage est libellée « DÉMARRER LA COURSE », comme dans la maquette de la charte (décision utilisateur). Elle lance le même parcours qu'aujourd'hui.
- **EF6 — Titre HexGL remplacé** : l'image de titre HexGL d'origine n'est plus affichée sur l'écran d'accueil ; le logo ACME et le message d'accueil la remplacent.

## 3. Comportements attendus

- Au chargement, l'écran d'accueil montre : logo ACME, message d'accueil, bouton « DÉMARRER LA COURSE », puis les réglages existants (Controls, Quality, HUD) et Credits.
- Les réglages gardent leur fonctionnement et leurs libellés en anglais (décision utilisateur) ; ils sont lisibles sur le nouveau fond.
- Clic sur le bouton de démarrage → étapes 2 (aide des commandes) → 3 (chargement) → 4 (course), identiques à l'existant.
- Les paramètres d'URL (`?quality=`, `?controlType=`, `?hud=`) se comportent comme avant.
- Le lien vers Credits reste présent et fonctionnel ; l'aller-retour Credits → accueil réaffiche l'accueil ACME.

## 4. Contraintes

- **Gameplay, contrôles et HUD en course inchangés** (physique, circuit, chrono, tours, sons, rendu 3D).
- **Charte** : fond principal sombre, jamais gris moyen dominant ; violet/bleu/cyan en accents ; logo non déformé, non recoloré, jamais sur un fond qui nuit à sa lisibilité. `logo.png` ayant un fond clair, il doit rester parfaitement lisible sur l'écran sombre.
- **Typographie** : titres sans-serif de graisse forte ; **aucune nouvelle dépendance webfont** (charte p. 3). La typographie existante peut être conservée ailleurs si elle reste lisible.
- **Sobriété** : pas d'effets complexes (charte p. 4).
- Application statique, sans build ni dépendance ajoutée ; aucune ressource externe ajoutée.
- Tests QUnit existants verts, sans dépendre de WebGL.
- Navigateur de référence pour la recette : Chrome (celui des scripts `ci-chrome` et du skill `run-hexgl`).

## 5. Décisions de conception déjà imposées

- Message d'accueil : « Bienvenue au ACME Racing Challenge » (charte, p. 4).
- Libellé du bouton : « DÉMARRER LA COURSE » ; le reste du menu reste en anglais (décision utilisateur).
- Titre HexGL d'origine remplacé par ACME ; mentions HexGL/BKcore conservées dans Credits (décision utilisateur).
- Fond uni `#08090D` ; bouton principal violet ; accents violet/bleu/cyan.
- Aucune webfont ajoutée.
- **Le périmètre visuel est l'écran d'accueil (`#step-1`) uniquement** : le ticket demande d'« adapter l'écran d'accueil ».

## 6. Cas limites et gestion des erreurs

- **WebGL non supporté** : comportement existant conservé (message « WebGL is not supported! » en anglais, redirection vers `get.webgl.org`). Ce message reste lisible sur le nouveau fond ; son texte n'est pas francisé (reste du menu en anglais).
- **Viewports de recette** : 1024×640 (référence), 1920×1080 (écran/borne large), 390×844 (portrait mobile). Sur chacun : pas de défilement horizontal, logo entier et non déformé, bouton de démarrage visible et utilisable.
- **Navigation Credits ↔ accueil** : l'accueil ACME est restitué à l'identique.
- **Contraste** : texte et bouton avec un ratio de contraste ≥ 4,5:1 (WCAG AA) sur leur fond ; l'état survol/focus du menu est visuellement distinct de l'état normal.

## 7. Hors périmètre

- **Autres écrans** : aide des commandes (étape 2), chargement (étape 3), course (étape 4), écran de score (étape 5) et écran Credits. Ils conservent leur apparence actuelle ; toute incohérence visuelle avec l'accueil ACME est signalée en recette, non corrigée ici.
- **Métadonnées** : titre de l'onglet, `og:*`, favicon, description. Le nom ACME n'y est pas exigé.
- Gameplay, physique, circuit, vaisseau, sons, HUD en course.
- Traduction des libellés autres que le bouton de démarrage.
- Correction des bugs listés dans `docs/architecture.md` §6, retrait de Google Analytics, licence, liens de partage et textes « Cityscape ».
- Nouvelles fonctionnalités (classement, multi-langue, configuration dynamique de l'identité, accessibilité au-delà du contraste et du focus).
- Version claire du logo (non fournie), nouveaux visuels de marque, optimisation du poids du logo, matrice de compatibilité navigateurs.

## 8. Critères d'acceptation

1. Le logo ACME est visible en entier, avec le même rapport largeur/hauteur que `logo.png` (écart ≤ 1 %), sur les trois viewports de recette (§6).
2. Le texte « Bienvenue au ACME Racing Challenge » apparaît à l'écran, identique à la charte.
3. Le bouton affiche « DÉMARRER LA COURSE » ; un clic enchaîne sur l'étape 2 puis la course, comme avant.
4. Le fond de l'écran d'accueil est `#08090D` uni ; les couleurs d'interface utilisées appartiennent à la palette de la charte ; l'image de fond et l'image de titre HexGL n'apparaissent plus. Les réglages et Credits restent lisibles (contraste ≥ 4,5:1).
5. Credits affiche toujours les mentions HexGL/BKcore.
6. Aucune webfont, dépendance ni requête externe supplémentaire n'est introduite.
7. Gameplay inchangé : aucun fichier de gameplay (`bkcore/**`, `bkcore.coffee/**`) n'est modifié ; la course démarre, le compte à rebours 3-2-1-Go s'exécute et le vaisseau accélère.
8. Les tests QUnit (`ci-chrome.*`) renvoient le code 0.
9. Une capture « après » de l'écran d'accueil (`?quality=0`, 1024×640) est ajoutée à côté de `ecran-accueil.png`, qui est conservée comme référence « avant ». Le product owner la valide contre l'intention de la charte p. 4 : logo en tête, titre, bouton violet, fond sombre.
10. Cas limites vérifiés : WebGL absent (message lisible), aller-retour Credits, viewports de recette sans défilement horizontal.

## 9. Points à valider par le product owner

Décisions prises par défaut dans cette version, à confirmer :
- Fond uni plutôt qu'image HexGL sous voile.
- Étapes 2, 3, 5 et Credits laissés en l'état.
- Pas de nom ACME dans le titre d'onglet ni les métadonnées de partage.
- Bouton violet uni (dégradé non exigé).
