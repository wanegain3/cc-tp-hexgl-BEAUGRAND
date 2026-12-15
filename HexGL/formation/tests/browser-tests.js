/* Tests du code existant HexGL, sans Node.js. QUnit est chargé localement. */
(function () {
  "use strict";
  if (typeof QUnit === "undefined") {
    document.documentElement.dataset.testStatus = "fail";
    document.documentElement.dataset.testCount = "0";
    document.documentElement.dataset.testFailures = "1";
    document.body.insertAdjacentHTML("afterbegin", "<p style='color:red'>QUnit introuvable : vérifiez le fichier vendor/qunit-2.26.0.js</p>");
    return;
  }

  // Compatible avec le script Chrome headless existant : état mesurable dans le DOM.
  QUnit.done(function (result) {
    const count = result.total;
    const failed = result.failed;
    const root = document.documentElement;
    root.setAttribute("data-test-count", String(count));
    root.setAttribute("data-test-failures", String(failed));
    root.setAttribute("data-test-status", failed === 0 && count >= 4 ? "pass" : "fail");
    let summary = document.getElementById("summary");
    if (!summary) {
      summary = document.createElement("p");
      summary.id = "summary";
      document.body.appendChild(summary);
    }
    summary.textContent = count + " test(s) : " + (count - failed) + " réussi(s), " + failed + " échec(s).";
  });

  const U = window.bkcore && window.bkcore.Utils;
  QUnit.module("HexGL — bkcore.Utils", function () {
    QUnit.test("updateClass ajoute une classe", function (assert) {
      assert.ok(U, "Utils.js chargé");
      const e = document.createElement("div");
      e.id = "test-hexgl-add";
      document.getElementById("qunit-fixture").appendChild(e);
      U.updateClass(e.id, "active", true);
      assert.true(e.classList.contains("active"));
    });
    QUnit.test("updateClass supprime une classe", function (assert) {
      assert.ok(U, "Utils.js chargé");
      const e = document.createElement("div");
      e.id = "test-hexgl-remove";
      e.className = "active";
      document.getElementById("qunit-fixture").appendChild(e);
      U.updateClass(e.id, "active", false);
      assert.false(e.classList.contains("active"));
    });
    QUnit.test("getOffsetTop additionne les décalages parent/enfant", function (assert) {
      const parent = {
        offsetTop: 37,
        offsetParent: null
      };
      const enfant = {
        offsetTop: 13,
        offsetParent: parent
      };
      assert.strictEqual(U.getOffsetTop(enfant), 50);
    });
    QUnit.test("getURLParameter lit les paramètres d'URL", function (assert) {
      assert.ok(U, "Utils.js chargé");
      U.URLParameters = null;
      const url = new URL(window.location.href);
      url.searchParams.set("hexgl_poc", "ok");
      // Le lanceur fournit hexgl_poc=ok ; en ouverture directe, on teste l'absence ou la présence.
      const expected = window.location.search.includes("hexgl_poc=ok") ? "ok" : null;
      assert.strictEqual(U.getURLParameter("hexgl_poc"), expected);
    });
  });

  // Tests de non-régression ajoutés avant refactoring : ils figent le comportement actuel
  // (formats, constantes de gameplay, séquence du compte à rebours). Ne lancent pas le jeu,
  // n'utilisent pas le rendu WebGL. Ne pas y figer logo, couleurs ni textes d'accueil.
  const B = window.bkcore;
  const near = (a, b) => Math.abs(a - b) < 1e-9;

  QUnit.module("HexGL — bkcore.Utils (complément)", function () {
    // Protège : updateClass est appelé avec des ids qui peuvent ne pas exister dans le DOM.
    QUnit.test("updateClass sur un id absent ne lève pas d'erreur", function (assert) {
      U.updateClass("id-inexistant-hexgl", "active", true);
      assert.ok(true, "aucune exception");
    });

    // Protège : isTouchDevice sert à choisir le contrôle par défaut (menu).
    QUnit.test("isTouchDevice renvoie un booléen", function (assert) {
      assert.strictEqual(typeof U.isTouchDevice(), "boolean");
    });

    // Protège : un paramètre d'URL absent reste indéfini (le menu utilise ?? pour le repli).
    QUnit.test("getURLParameter renvoie undefined pour un paramètre absent", function (assert) {
      U.URLParameters = null;
      assert.strictEqual(U.getURLParameter("parametre_absent_hexgl"), undefined);
    });
  });

  QUnit.module("HexGL — bkcore.Timer", function () {
    // Protège : décomposition h/m/s/ms utilisée par le HUD et les classements.
    QUnit.test("msToTime décompose une durée en h, m, s, ms", function (assert) {
      const t = B.Timer.msToTime(3723456);
      assert.deepEqual([t.h, t.m, t.s, t.ms], [1, 2, 3, 456]);
    });

    // Protège : format d'affichage des temps (minutes et secondes sur 2 caractères, ms sur 4).
    QUnit.test("msToTimeString complète par des zéros (ms sur 4 caractères)", function (assert) {
      const t = B.Timer.msToTimeString(92345);
      assert.deepEqual([t.h, t.m, t.s, t.ms], ["00", "01", "32", "0345"]);
    });

    QUnit.test("zfill complète à gauche sans tronquer", function (assert) {
      assert.strictEqual(B.Timer.zfill(5, 2), "05");
      assert.strictEqual(B.Timer.zfill(123, 2), "123");
    });

    // Protège : un chronomètre inactif ne compte pas (départ du compte à rebours).
    QUnit.test("un timer non démarré ne met pas à jour le temps écoulé", function (assert) {
      const t = new B.Timer();
      t.update();
      assert.strictEqual(t.time.elapsed, 0);
      assert.false(t.active);
    });

    QUnit.test("start puis update mesure le temps écoulé, pause le désactive", function (assert) {
      const t = new B.Timer();
      t.start();
      t.time.start -= 500;
      t.update();
      assert.ok(t.time.elapsed >= 500 && t.time.elapsed < 1000, "elapsed proche de 500 ms");
      t.pause(true);
      assert.false(t.active);
    });
  });

  QUnit.module("HexGL — RaceData (enregistrement de course)", function () {
    function faussVaisseau() {
      return {
        lastX: null,
        getPosition: function () { return { x: 1, y: 2, z: 3 }; },
        getQuaternion: function () { return { x: 0, y: 0, z: 0, w: 1 }; },
        teleport: function (p) { this.lastX = p.x; }
      };
    }

    // Protège : une ligne [temps, x, y, z, qx, qy, qz, qw] par appel de tick.
    QUnit.test("tick enregistre un point par appel", function (assert) {
      const r = new B.hexgl.RaceData("Cityscape", "timeattack", faussVaisseau());
      r.tick(0);
      r.tick(16);
      assert.strictEqual(r.data.length, 2);
      assert.strictEqual(r.last, 1);
      assert.deepEqual(r.data[1], [16, 1, 2, 3, 0, 0, 0, 1]);
    });

    // Protège : le format exporté en localStorage est relu à l'identique (mode replay).
    QUnit.test("export puis import conserve les données", function (assert) {
      const r = new B.hexgl.RaceData("Cityscape", "timeattack", faussVaisseau());
      r.tick(0);
      r.tick(16);
      const relue = new B.hexgl.RaceData("Cityscape", "replay", faussVaisseau());
      relue.import(r.export());
      assert.strictEqual(relue.last, 1);
      assert.deepEqual(relue.data, r.data);
    });

    // Protège : interpolation linéaire de la position pendant le replay.
    QUnit.test("applyInterpolated interpole la position entre deux points", function (assert) {
      const ship = faussVaisseau();
      const r = new B.hexgl.RaceData("Cityscape", "replay", ship);
      r.import([
        [0, 0, 0, 0, 0, 0, 0, 1],
        [100, 10, 0, 0, 0, 0, 0, 1]
      ]);
      r.applyInterpolated(50);
      assert.ok(near(ship.lastX, 5), "x interpolé à mi-chemin vaut 5");
    });
  });

  QUnit.module("HexGL — Gameplay (compte à rebours)", function () {
    // Protège : séquence 3-2-1-Go sans HUD (seuils 1 s, 2 s, 3 s, 4 s) et activation du vaisseau à Go.
    QUnit.test("les étapes passent de 0 à 4 aux seuils 1 s, 2 s, 3 s, 4 s", function (assert) {
      const ship = { active: false, reset: function () {} };
      const piste = {
        name: "Cityscape",
        spawn: { x: 0, y: 0, z: 0 },
        spawnRotation: { x: 0, y: 0, z: 0 },
        checkpoints: { list: [0, 1, 2], start: 0, last: 2 }
      };
      const g = new B.hexgl.Gameplay({ hud: null, shipControls: ship, track: piste, mode: "timeattack", analyser: null, pixelRatio: 1 });
      g.start();
      const horloge = { time: { elapsed: 0 }, update: function () {}, start: function () {} };
      g.timer = horloge;
      const etapes = [];
      for (const ms of [999, 1000, 2000, 3000, 4000]) {
        horloge.time.elapsed = ms;
        g.update();
        etapes.push(g.step);
      }
      assert.deepEqual(etapes, [0, 1, 2, 3, 4]);
      assert.true(ship.active, "vaisseau actif à Go");
    });
  });

  QUnit.module("HexGL — réglages de difficulté", function () {
    function reglages(difficulte, godmode) {
      const c = {};
      B.hexgl.HexGL.prototype.tweakShipControls.call({ difficulty: difficulte, godmode: godmode, components: { shipControls: c } });
      return c;
    }

    // Protège : constantes du mode casual (vitesse, poussée, dégâts de bouclier).
    QUnit.test("difficulté casual (0) : constantes de référence", function (assert) {
      const c = reglages(0, false);
      assert.strictEqual(c.maxSpeed, 7.0);
      assert.strictEqual(c.thrust, 0.02);
      assert.strictEqual(c.shieldDamage, 0.06);
      assert.strictEqual(c.boosterSpeed, 3.5);
    });

    // Protège : constantes du mode hard.
    QUnit.test("difficulté hard (1) : constantes de référence", function (assert) {
      const c = reglages(1, false);
      assert.strictEqual(c.maxSpeed, 9.6);
      assert.strictEqual(c.shieldDamage, 0.03);
      assert.ok(near(c.boosterSpeed, 9.6 * 0.35), "boosterSpeed = 35 % de maxSpeed");
    });

    // Protège : le mode godmode annule les dégâts de bouclier.
    QUnit.test("godmode met les dégâts de bouclier à zéro", function (assert) {
      const c = reglages(0, true);
      assert.strictEqual(c.shieldDamage, 0);
    });
  });
})();
