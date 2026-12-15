# Spec 001 — Personnalisation événementielle ACME de l'écran d'accueil HexGL

Statut : brouillon v2, à valider. Critères bloqués par P1, P2, P4 et P5 (indiqués dans chaque critère).
Sources : `formation/tickets/company-event.md` (besoin, source de vérité), `formation/identite/charte_graphique_acme.pdf` (contraintes d'identité), `formation/identite/logo.png` (logo), `docs/architecture.md`, `CLAUDE.md`.

---

## 1. Contexte et objectif

ACME veut utiliser HexGL lors d'un événement d'entreprise. L'écran d'accueil (menu de l'étape 1) doit porter l'identité visuelle ACME : logo, couleurs de la charte, nom de l'entreprise et message d'accueil. Le jeu lui-même ne change pas.

Aujourd'hui, l'écran d'accueil affiche le visuel HexGL (titre « HexGL by BKcore » avec l'illustration du vaisseau), un fond flou clair bleu et gris, et un menu aux couleurs HexGL. Il ne porte aucun élément ACME.

Objectif : un écran d'accueil à l'identité ACME, sobre et maintenable, sans effet sur la course.

## 2. Exigences fonctionnelles

- **EF1 — Logo.** Le logo ACME fourni est visible sur l'écran d'accueil, sans déformation ni recoloration.
- **EF2 — Nom de l'entreprise.** « ACME » apparaît à l'écran, au minimum dans le logo et dans le message d'accueil.
- **EF3 — Message d'accueil.** Le message « Bienvenue au ACME Racing Challenge » est affiché sur l'écran d'accueil (P1).
- **EF4 — Couleurs par élément.** Chaque élément de l'écran d'accueil reçoit une couleur définie en D2 : fond, message, options, « Start », survol et sélection.
- **EF5 — Titre HexGL.** Le titre « HexGL by BKcore » et l'illustration du vaisseau ne figurent plus sur l'écran d'accueil. Ils sont remplacés par le logo ACME et le message (D6, P4).
- **EF6 — Menu inchangé en fonction.** Les options (Controls, Quality, HUD, Godmode si visible), « Start » et « Credits » gardent leur comportement.
- **EF7 — Texte alternatif du logo.** Le logo porte le texte alternatif « ACME ». Ajout retenu, non demandé par le ticket (voir D9).

## 3. Comportements attendus

- Au chargement de la page, l'écran d'accueil affiche : logo ACME, message d'accueil, menu. Rien d'autre de HexGL n'y figure.
- Un clic sur une option du menu fait le même cycle qu'avant (valeurs, libellés), avec les nouvelles couleurs.
- « Credits » ouvre l'écran de crédits, un clic n'importe où ramène au menu, comme avant. Les crédits restent inchangés, y compris l'attribution à BKcore.
- « Start » enchaîne sur les mêmes étapes qu'avant : aide (étape 2), chargement (étape 3), course (étape 4), fin (étape 5). Ces étapes ne sont pas modifiées (D8).
- Si WebGL n'est pas disponible, le bouton « Start » affiche « WebGL is not supported! » et renvoie vers la page d'aide WebGL, comme avant. Le message reste lisible sur le nouveau fond.
- Pendant la course, le HUD, la vitesse, les contrôles, la physique et les effets restent identiques à la version actuelle.

## 4. Contraintes

- **C1 — Gameplay inchangé.** Contrôles, physique, course, HUD, décompte, points de contrôle, tours, fin de course : aucun changement de comportement (ticket, charte §3).
- **C2 — Logo.** Utiliser le fichier fourni sans déformer ses proportions, sans recolorer, sans ombre ni contour, avec une zone de respiration autour (charte §1).
- **C3 — Typographie.** Conserver la police existante du jeu. Ne pas introduire de nouvelle police distante pour le rebranding (charte §2, intégration legacy).
- **C4 — Effets sobres.** Pas d'effet additionnel complexe (charte §3). Les animations existantes de l'écran d'accueil peuvent rester tant qu'elles ne réduisent ni le contraste ni la lisibilité. Aucune nouvelle animation.
- **C5 — Contraste.** Critères retenus pour ce projet (choix de conception, non imposé par la charte) : texte normal de l'écran d'accueil au moins 4,5:1 sur son fond (niveau AA), élément d'interface distinct de son fond au moins 3:1. Règles d'usage :
  - Texte principal en blanc `#FFFFFF`, sur toute la largeur du dégradé (D1).
  - Cyan `#00C4E8` en texte seulement sur la partie sombre du dégradé. Sur le violet, il tombe à environ 2,9:1.
  - Violet `#7628FF` jamais en texte normal sur le noir profond (environ 3,3:1).
- **C6 — Tests de non-régression.** La suite QUnit reste verte sans modifier les tests de gameplay. Aucun test ne doit figer un élément de branding (logo, couleurs, textes), conformément à `CLAUDE.md`. Le nombre de tests peut évoluer.
- **C7 — Captures de référence.** Après validation (critère 16), la capture de l'écran d'accueil est régénérée. La capture de course reste à l'identique, puisque la course n'a pas changé. Ces captures sont des repères visuels, pas des comparaisons pixel à pixel (`CLAUDE.md`).
- **C8 — Périmètre.** Les anomalies connues de `CLAUDE.md` (menu après paramètre d'URL, `.gitignore`, `manifest.webapp`) ne sont pas corrigées dans ce lot.
- **C9 — Pas de dépendance nouvelle.** Aucune bibliothèque ni service externe ajouté pour cette personnalisation.

## 5. Décisions de conception

Les décisions D1 à D6 découlent du ticket ou de la charte. D7 à D9 sont des choix retenus pour ce lot, non demandés explicitement : à valider.

- **D1 — Fond en dégradé.** Le fond est un dégradé du noir profond `#08090D` vers le violet `#7628FF`. Le fond flou clair actuel est remplacé. Le dégradé reste sombre sur toute sa surface. Il ne contient aucun gris neutre. La charte autorise les dégradés pour les éléments événementiels, et impose un fond sombre aux accents lumineux. Le texte blanc y reste supérieur à 4,5:1 : environ 19:1 sur le noir, environ 6:1 sur le violet. Direction et répartition du dégradé : au plan.
- **D2 — Couleurs par élément.**
  - Fond : dégradé de D1.
  - Message d'accueil et titres : blanc `#FFFFFF`.
  - Logo : sur un panneau blanc (D3).
  - Options du menu et « Credits » : blanc. Survol et sélection : cyan `#00C4E8`, en partie sombre du dégradé.
  - « Start » : dégradé événementiel `#7628FF → #315BFF`, texte blanc. Ce bouton est placé sur la partie sombre du dégradé, ou son contraste avec le fond est au moins 3:1 (règle C5).
  - Gris clair `#E6E8EE` pour les surfaces secondaires, si nécessaire.
- **D3 — Logo sur fond sombre.** Le logo est en bleu marine très foncé, avec une icône bleue et cyan. Sur le noir il est illisible. Il est donc posé sur un panneau blanc, comme le fait la maquette de la charte (page 4). Le panneau est le support du logo, il ne fait pas partie du logo et ne lui ajoute pas de contour. Aucune version claire n'est fournie (P2).
- **D4 — Typographie.** Police existante du jeu (C3).
- **D5 — Libellé « Start ».** Le libellé « Start » est conservé. Le ticket ne demande pas de le changer. La maquette de la charte (« DEMARRER LA COURSE ») est une intention visuelle (P3).
- **D6 — Titre et illustration HexGL.** Le titre HexGL et l'illustration du vaisseau sont retirés de l'écran d'accueil et remplacés par le logo ACME et le message. Cette déduction du ticket reste à confirmer (P4).
- **D7 — Crédits.** La mention BKcore reste dans les crédits, sans modification. Choix retenu, non demandé : à valider.
- **D8 — Ce qui ne change pas.** Étapes 2 (aide), 3 (chargement), 4 (course) et 5 (fin), HUD et écran de fin ne sont pas personnalisés. Choix retenu : à confirmer (P6).
- **D9 — Texte alternatif du logo.** Le texte alternatif « ACME » est ajouté (EF7). Choix retenu, non demandé : à valider.

## 6. Cas limites et gestion des erreurs

- **L1 — Logo absent ou non chargé.** Le texte « ACME » s'affiche à la place du logo, avec le même message et le même menu. Le jeu se lance normalement.
- **L2 — Dégradé non supporté.** Le fond devient le noir profond `#08090D` uni. Le contenu reste lisible, aucune erreur visible.
- **L3 — Petit écran (viewport de test 360×640).** Le logo reste entier et proportionné. Le message passe à la ligne sans être tronqué, sur deux lignes au maximum. Les options restent cliquables au toucher. Le viewport 360×640 est un cas de test retenu, pas une exigence du ticket.
- **L4 — Paysage et redimensionnement (viewport de test 640×360).** Logo, message et menu restent entièrement visibles. Le logo ne recouvre pas le menu, quelle que soit la taille de la fenêtre. Un redimensionnement pendant l'affichage de l'écran ne casse ni la mise en page ni le menu.
- **L5 — Appareil tactile.** Le mode de contrôle par défaut est le tactile. Le menu fonctionne au toucher, comme avant.
- **L6 — Pas de WebGL.** Le message d'erreur reste lisible sur le nouveau fond (C5).
- **L7 — Paramètres d'URL.** Les paramètres d'URL existants continuent d'être lus. Leur comportement d'affichage est inchangé, y compris l'anomalie connue du menu (hors périmètre, C8).
- **L8 — Haute densité d'écran.** Le logo est affiché à une taille égale ou inférieure à sa taille native, sans agrandissement qui rendrait le trait flou.

## 7. Hors périmètre

- Gameplay, physique, contrôles, HUD, décompte, tours, fin de course, score.
- Étapes 2 (écran d'aide), 3 (barre de chargement), 4 (course), 5 (fin), sauf choix de P6.
- Titre de la page (onglet du navigateur), balises de partage, icône du site. Ce sont des métadonnées, non l'écran d'accueil. Hors périmètre par défaut (P7).
- Sous-titre et bouton « DEMARRER LA COURSE » de la maquette (D5).
- Version claire du logo, nouvelle police, animations élaborées.
- Contenu des crédits (D7).
- Navigation au clavier du menu : le menu n'est pas navigable au clavier aujourd'hui, et ce lot ne le change pas.
- Google Analytics, hébergement, déploiement, multilingue.
- Correction des anomalies connues de `CLAUDE.md` et de `docs/architecture.md` §8.

## 8. Points ouverts

- **P1 — Formulation du message.** La charte donne « Bienvenue au ACME Racing Challenge ». « au ACME » est grammaticalement bancal devant un nom de marque. Par défaut, le texte exact de la charte est retenu, car la charte fait foi. Une variante (par exemple « Bienvenue chez ACME Racing Challenge ») doit être validée par ACME Communication avant intégration. **Bloque le critère 2.**
- **P2 — Version claire du logo.** La charte demande la version claire sur fond sombre « si disponible ». Seul `logo.png` est fourni. D3 (panneau blanc) s'applique par défaut. Si une version claire existe, elle remplace le panneau. **Bloque la forme exacte du critère 1.**
- **P3 — Libellé du bouton.** « Start » est conservé (D5). Passer à « DEMARRER LA COURSE » est une évolution à demander séparément.
- **P4 — Retrait du titre HexGL.** D6 retire le titre et le vaisseau de l'écran d'accueil. À confirmer par le demandeur. **Bloque le critère 5.**
- **P5 — Fichier de logo.** La charte cite `training/acme-logo.png` et `training/charte-graphique-acme.pdf`. Le dépôt contient `formation/identite/logo.png` et `formation/identite/charte_graphique_acme.pdf`. Il faut confirmer que `formation/identite/logo.png` est le logo officiel de l'exercice. **Bloque le critère 1.**
- **P6 — Écrans après « Start ».** L'écran d'aide (étape 2) et la barre de chargement (étape 3) portent encore l'identité HexGL. Ils sont hors périmètre par défaut (D8). À confirmer : si ACME veut les personnaliser, cela élargit le lot.
- **P7 — Titre de l'onglet du navigateur.** L'onglet affiche « HexGL by BKcore », visible pendant l'événement. Hors périmètre par défaut (section 7). À confirmer.

## 9. Critères d'acceptation

Chaque critère indique sa méthode de vérification et, le cas échéant, le point ouvert qui le bloque.

1. **Logo.** Le logo `formation/identite/logo.png` est affiché entier, sur panneau blanc, sans déformation : largeur et hauteur affichées restent proportionnelles à l'original, à 1 pixel près sur chaque dimension. *Vérification : mesure des dimensions affichées sur la capture. Bloqué par P2 et P5.*
2. **Message.** « Bienvenue au ACME Racing Challenge » (ou la variante validée) s'affiche exactement. *Vérification : lecture de la capture. Bloqué par P1.*
3. **Fond en dégradé.** Le fond est un dégradé entre le noir profond et le violet, sans zone grise neutre. *Vérification : relevé de la couleur de cinq points de la capture (quatre coins et centre). Chaque point est sombre et teinté noir ou violet, aucun n'est gris neutre.*
4. **Couleurs par élément.** Chaque élément de l'écran d'accueil utilise la couleur prévue en D2. Aucune couleur de l'ancien menu (bleu et orange HexGL) ne reste. *Vérification : relevé des couleurs de chaque élément sur la capture, comparé à D2.*
5. **Pas de visuel HexGL.** Le titre « HexGL by BKcore » et l'illustration du vaisseau ne sont plus visibles sur l'écran d'accueil. *Vérification : revue visuelle de la capture. Bloqué par P4.*
6. **Menu fonctionnel.** Chaque option cycle comme avant. « Credits » ouvre les crédits, un clic les referme. « Start » mène à l'écran d'aide. *Vérification : parcours manuel de chaque option, dans l'ordre.*
7. **Course inchangée.** Avec la même entrée clavier (accélération de 4,5 s), la version nouvelle et la version de référence donnent un décompte « 3, 2, 1, Go » identique et une vitesse finale dans la même plage (plusieurs essais de chaque version). *Vérification : deux séries d'essais, avant et après. Les valeurs de vitesse sont relevées dans le HUD.*
8. **Tests.** `formation\tests\ci-chrome.bat` (Windows) renvoie le code 0, sans test en échec. Aucun test de gameplay n'a été modifié pour passer. *Vérification : exécution de la commande.*
9. **Aucun branding figé.** Aucun test ajouté ne vérifie le logo, une couleur ou un texte de l'écran d'accueil. *Vérification : revue du diff des tests.*
10. **Captures.** `ecran-accueil-reference` est régénérée après le critère 16. La capture de course n'a pas de différence de HUD (position, couleur, texte des éléments). *Vérification : revue visuelle des deux captures.*
11. **Contraste.** Le texte blanc atteint au moins 4,5:1 sur tout le dégradé. Le cyan en texte n'est utilisé que sur la partie sombre (au moins 4,5:1). Le bouton « Start » a au moins 3:1 avec le fond. *Vérification : calcul de contraste sur les couleurs relevées, avec un outil de contraste.*
12. **Petit écran et paysage.** À 360×640 (portrait) et 640×360 (paysage) : logo entier, message sur deux lignes au maximum en portrait, options cliquables au toucher. *Vérification : capture à ces deux dimensions.*
13. **Repli logo.** Si le fichier du logo est indisponible, « ACME » est affiché en texte et le jeu reste jouable de bout en bout. *Vérification : test avec le fichier retiré.*
14. **Sans WebGL.** Le message « WebGL is not supported! » est lisible sur le nouveau fond (contraste de C5). *Vérification : test du cas sans WebGL.*
15. **Texte alternatif.** Le logo a le texte alternatif « ACME ». *Vérification : lecture de l'attribut dans le navigateur.*
16. **Validation.** Le demandeur du ticket valide l'écran d'accueil par rapport à la charte (page 4) avant que les captures soient régénérées. *Vérification : validation écrite du demandeur.*
