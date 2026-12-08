/* Point unique de configuration du branding événementiel (ACME).
   Seul ce fichier contient des valeurs de marque ; le CSS lit les variables --brand-*. */
(function (global) {
  "use strict";

  var BRANDING = {
    name: "ACME",
    welcome: "Bienvenue au ACME Racing Challenge",
    startLabel: "DÉMARRER LA COURSE",
    logo: { src: "branding/logo.png", alt: "ACME" },
    colors: {
      bg: "#08090D",
      primary: "#7628FF",
      secondary: "#315BFF",
      accent: "#00C4E8",
      text: "#FFFFFF",
      surface: "#E6E8EE",
      logoBackdrop: "#FFFFFF"
    },

    // Pose chaque couleur en variable CSS --brand-<clé> sur l'élément racine.
    applyColors: function (root) {
      var c = this.colors;
      Object.keys(c).forEach(function (k) {
        root.style.setProperty("--brand-" + k, c[k]);
      });
    },

    // Remplit logo, message d'accueil et libellé du bouton ; ignore les éléments absents.
    // textContent / propriétés uniquement : aucune injection de HTML.
    applyTexts: function (doc) {
      var logo = doc.getElementById("brand-logo");
      var welcome = doc.getElementById("brand-welcome");
      var start = doc.getElementById("start");
      if (logo) { logo.src = this.logo.src; logo.alt = this.logo.alt; }
      if (welcome) { welcome.textContent = this.welcome; }
      if (start) { start.textContent = this.startLabel; }
    }
  };

  // Dégradé de l'écran d'accueil, construit à partir de la palette (sombre -> violet -> bleu).
  BRANDING.colors.bgGradient = "linear-gradient(160deg, " + BRANDING.colors.bg + " 0%, " +
    BRANDING.colors.primary + " 55%, " + BRANDING.colors.secondary + " 100%)";

  global.BRANDING = BRANDING;
  // Chargé dans <head> : les couleurs sont posées avant le premier rendu.
  if (global.document && global.document.documentElement) {
    BRANDING.applyColors(global.document.documentElement);
  }
})(window);
