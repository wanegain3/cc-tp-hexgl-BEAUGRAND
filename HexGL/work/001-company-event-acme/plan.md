# Plan 001 — Personnalisation ACME de l'écran d'accueil HexGL

Statut : plan validé (option 1 retenue pour le texte). Version allégée : sans test navigateur ni capture. Aucun code écrit à ce stade.
Spec de référence : `work/001-company-event-acme/spec.md` (v2).

---

## 1. Objectif

Appliquer la spec 001 à l'écran d'accueil (étape 1) : fond en dégradé noir → violet, logo ACME sur panneau blanc, message d'accueil, couleurs du menu. Le gameplay, le menu fonctionnel et les étapes 2 à 5 restent inchangés. Le changement se limite à du CSS et du HTML.

## 2. État actuel et architecture concernée

- `index.html`, `#step-1` : contient `#global` (fond `css/bg.jpg`, animation `animbg`), `#title` (vide, fond `css/title.png`, animation `anim`) et `#menucontainer > #menu`.
- `css/multi.css` :
  - `@keyframes animbg` : `translateY` ±5 px, appliqué à `#global`.
  - `@keyframes anim` : `translateY` ±10 px, appliqué à `#title`.
  - `#menu div` : bande blanche translucide en fond, lueur blanche en `text-shadow`, couleur `#4190bb`.
  - `#start` : couleur `#f66439`. `#start:hover` utilise `!important`.
- `launch.coffee` / `launch.js` : gèrent le menu et le texte des options via `innerHTML`. Aucune modification.
- `formation/tests/` : pages QUnit qui ne chargent pas le CSS de l'accueil.

## 3. Approche technique

1. **Surcharge par une feuille de marque** `branding/acme.css`, chargée après `css/multi.css`. `multi.css` reste intact. Le retrait se fait en supprimant une ligne dans `index.html`.
2. **Fond** : dans `#global`, `linear-gradient` du noir `#08090D` vers le violet `#7628FF`. `background-image` de `bg.jpg` retiré. Animation supprimée. Le `body` reçoit `#08090D` comme couleur de repli.
3. **Titre** : `#title` sans image de fond ni animation. Il contient le panneau blanc (logo + message), centré en colonne.
4. **Menu** : surcharge de `#menu div` (fond transparent, pas de lueur, texte blanc), de `#menu div:hover` et de `#start`. Pour `#start:hover`, le `!important` d'origine est surclassé par un `!important` placé plus loin dans l'ordre de chargement.
5. **Logo** : copie de `formation/identite/logo.png` vers `branding/logo-acme.png`, puis `<img alt="ACME">` dans le HTML. Pas de `background-image`, pour garder le texte alternatif.
6. **Valeurs en dur**, sans variables CSS, pour rester compatible avec les anciens navigateurs du projet (code IE, Firefox OS).

## 4. Fichiers et modules impactés

| Fichier | Action | Raison |
|---|---|---|
| `branding/acme.css` | Créer | Couleurs, dégradé, panneau, mise en page, surcharges du menu |
| `branding/logo-acme.png` | Créer (copie) | Logo officiel, après confirmation de P5 |
| `index.html` | Modifier | `<link>` vers `branding/acme.css` ; contenu de `#title` remplacé par le bloc `BRANDING` (logo + message) |

Non modifiés : `launch.coffee`, `launch.js`, `css/multi.css`, `css/fonts.css`, `bkcore*`, `libs/`, les tests, le `<title>` (P7). `css/bg.jpg` et `css/title.png` restent dans le dépôt, sans être utilisés.

## 5. Structure des données de branding

- `branding/acme.css` commence par un commentaire listant les valeurs de référence :
  - fond : `#08090D` → `#7628FF`
  - texte : `#FFFFFF`
  - accent survol : `#00C4E8`
  - bouton « Start » : `#7628FF` → `#315BFF`
  - panneau logo : `#FFFFFF`
- **Point unique de configuration (retenu)** :
  - visuel : `branding/acme.css` et le dossier `branding/` ;
  - texte et logo : bloc `BRANDING` de `index.html`, repéré par des commentaires. Le message et le texte alternatif ne sont modifiés qu'à cet endroit.
- Aucun JavaScript de marque. Le texte s'affiche avec le HTML, sans dépendre d'un script.

## 6. Décisions techniques principales

- **Une feuille de style pour le visuel**, sans variables CSS ni préprocesseur.
- **Animations supprimées** sur `#global` et `#title`. Motif : un `#global` décalé de ±5 px laisserait apparaître le blanc du `body` sur les bords du dégradé. C'est le choix C4 de la spec, réversible.
- **Lueur `text-shadow` du menu supprimée**, pour la sobriété de la charte. Réversible.
- **Bande blanche translucide du menu supprimée**. Sur fond sombre, elle produit un gris moyen que la charte interdit.
- **Aucune modification de `launch.js`**. Libellés et cycle des options restent gérés par le code existant.

## 7. Risques et compatibilité

- **Cache navigateur** : après modification du CSS, recharger en forçant (Ctrl+F5) avant de juger le rendu.
- **Ordre de chargement** : `branding/acme.css` après `css/multi.css`. Sinon les `!important` d'origine gagnent.
- **Chemins** : logo référencé depuis `index.html` (et non depuis le CSS), pour éviter les erreurs de chemin relatif.
- **Poids du logo** : s'il est plus large que l'affichage, le réduire en CSS (`max-width`) sans l'agrandir (L8).
- **Encodage** : UTF-8 sans BOM, comme le reste du projet.
- **Crédits** : `#credits` n'a pas encore été lu. À vérifier au début de l'étape 2. S'il a un fond noir uni, il reste inchangé (D7).
- **Rendu non vérifié automatiquement** : sans test navigateur ni capture, le rendu réel n'est contrôlé que par relecture du code et par le demandeur (critère 16).
- **Dépendance à P5 et P1** : la copie du logo attend la confirmation de P5 ; le texte du message attend P1.

## 8. Stratégie de tests et de vérification

Aucun test navigateur, aucune capture, aucun lancement du jeu. Vérifications statiques uniquement :

- **Périmètre du diff** : `git status` et `git diff` ne montrent que `index.html` (modifié) et `branding/` (nouveau). Aucun fichier JavaScript, `multi.css`, test ou `bkcore*` modifié (C1, C6).
- **Références** : le chemin du logo et celui de `branding/acme.css` existent sur disque, et le `<link>` vient après `css/multi.css`.
- **Sélecteurs** : chaque surcharge cible un sélecteur existant dans `css/multi.css`. Les `!important` d'origine sont surclassés dans le bon ordre.
- **Contrastes** : calculés à partir des valeurs hexadécimales de la spec (C5), sans relevé sur capture.
- **Relecture** : `index.html` et `branding/acme.css` relus une fois, en UTF-8 sans BOM.
- **Rendu** : vérifié par le demandeur sur le fichier réel (critère 16), hors de ce plan.

## 9. Plan d'implémentation en 3 étapes

**Étape 1 — Fond, logo, message.**
- Copier le logo (après P5). Créer `branding/acme.css` avec le fond et le panneau. Modifier `index.html` (`<link>` et bloc `BRANDING`).
- Vérifier (statique) : chemins existants, `<link>` bien placé, diff limité aux fichiers prévus.

**Étape 2 — Menu et cas limites.**
- Surcharger le menu (couleurs, bande, lueur, survol, « Start »). Lire `#credits` pour décider de son sort (D7).
- Vérifier (statique) : chaque sélecteur surchargé existe dans `multi.css` ; les cas limites (WebGL absent, logo absent) ne touchent que le HTML du bloc `BRANDING` et le CSS de marque.

**Étape 3 — Relecture finale.**
- Relecture du diff complet. Contrôle des points listés en section 8.
- Remise au demandeur pour le contrôle visuel (critère 16).
- Commit uniquement après validation finale. Aucun commit pendant l'implémentation.
