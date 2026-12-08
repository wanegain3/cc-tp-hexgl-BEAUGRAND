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
  QUnit.module("HexGL — bkcore.Utils (non-régression)", function () {
    QUnit.test("updateClass ignore un id inconnu sans lever d'erreur", function (assert) {
      assert.strictEqual(U.updateClass("id-inexistant-hexgl", "active", true), undefined);
    });
    QUnit.test("getOffsetTop sans parent renvoie son propre décalage", function (assert) {
      assert.strictEqual(U.getOffsetTop({ offsetTop: 21, offsetParent: null }), 21);
    });
    QUnit.test("getURLParameter renvoie les valeurs sous forme de chaînes, undefined si absent", function (assert) {
      const avant = window.location.href;
      history.replaceState(null, "", "?hexgl_poc=ok&quality=0&hud=1");
      U.URLParameters = null;
      try {
        assert.strictEqual(U.getURLParameter("quality"), "0");
        assert.strictEqual(U.getURLParameter("hud"), "1");
        assert.strictEqual(U.getURLParameter("absent"), undefined);
      } finally {
        history.replaceState(null, "", avant);
        U.URLParameters = null;
      }
    });
  });

  const T = window.bkcore && window.bkcore.Timer;
  QUnit.module("HexGL — bkcore.Timer", function () {
    QUnit.test("msToTime décompose h/m/s/ms", function (assert) {
      assert.deepEqual(T.msToTime(3723456), { h: 1, m: 2, s: 3, ms: 456 });
      assert.deepEqual(T.msToTime(0), { h: 0, m: 0, s: 0, ms: 0 });
    });
    QUnit.test("msToTimeString complète avec des zéros (h/m/s sur 2, ms sur 4)", function (assert) {
      assert.deepEqual(T.msToTimeString(61005), { h: "00", m: "01", s: "01", ms: "0005" });
    });
    QUnit.test("zfill complète sans jamais tronquer", function (assert) {
      assert.strictEqual(T.zfill(7, 3), "007");
      assert.strictEqual(T.zfill(12345, 3), "12345");
    });
    QUnit.test("start/pause pilotent l'état actif et la remise à zéro", function (assert) {
      const t = new T();
      assert.false(t.active, "inactif à la création");
      t.start();
      assert.true(t.active);
      assert.strictEqual(t.time.elapsed, 0);
      t.pause(true);
      assert.false(t.active);
      t.pause(false);
      assert.true(t.active);
    });
    QUnit.test("update ne fait rien tant que le chrono est inactif", function (assert) {
      const t = new T();
      t.time.elapsed = 123;
      t.update();
      assert.strictEqual(t.time.elapsed, 123);
    });
  });

  const G = window.bkcore && window.bkcore.hexgl && window.bkcore.hexgl.Gameplay;
  function nouveauGameplay(opts) {
    return new G(Object.assign({ hud: null, shipControls: { active: true, destroyed: false } }, opts));
  }
  QUnit.module("HexGL — bkcore.hexgl.Gameplay (sans rendu)", function () {
    QUnit.test("mode inconnu ou absent → timeattack ; modes déclarés conservés", function (assert) {
      assert.strictEqual(nouveauGameplay({}).mode, "timeattack");
      assert.strictEqual(nouveauGameplay({ mode: "nimporte" }).mode, "timeattack");
      assert.strictEqual(nouveauGameplay({ mode: "replay" }).mode, "replay");
    });
    QUnit.test("état initial : 3 tours, aucun résultat, compte à rebours à l'étape 0", function (assert) {
      const g = nouveauGameplay({});
      assert.strictEqual(g.maxLaps, 3);
      assert.strictEqual(g.lap, 1);
      assert.strictEqual(g.result, g.results.NONE);
      assert.strictEqual(g.step, 0);
    });
    QUnit.test("checkPoint renvoie le bleu d'un pixel jaune (255,255,b<250), sinon -1", function (assert) {
      let pixel;
      const g = nouveauGameplay({
        analyser: { pixels: { width: 2048, height: 2048 }, getPixel: function () { return pixel; } },
        pixelRatio: 1
      });
      g.shipControls.dummy = { position: { x: 0, z: 0 } };
      pixel = { r: 255, g: 255, b: 2 };
      assert.strictEqual(g.checkPoint(), 2);
      pixel = { r: 255, g: 255, b: 250 };
      assert.strictEqual(g.checkPoint(), -1, "b >= 250 = pas un checkpoint");
      pixel = { r: 0, g: 0, b: 0 };
      assert.strictEqual(g.checkPoint(), -1);
    });
    QUnit.test("checkPoint convertit la position du vaisseau en pixel (centre + position × pixelRatio)", function (assert) {
      let demande;
      const g = nouveauGameplay({
        analyser: { pixels: { width: 2048, height: 1000 }, getPixel: function (x, z) { demande = [x, z]; return { r: 0, g: 0, b: 0 }; } },
        pixelRatio: 0.5
      });
      g.shipControls.dummy = { position: { x: 100, z: -40 } };
      g.checkPoint();
      assert.deepEqual(demande, [1074, 480]);
    });
    QUnit.test("end(FINISH) et end(DESTROYED) figent la course (étape 100, vaisseau inactif)", function (assert) {
      [1, 2].forEach(function (r) {
        const g = nouveauGameplay({});
        g.end(r);
        assert.strictEqual(g.result, r);
        assert.strictEqual(g.step, 100);
        assert.false(g.shipControls.active);
        assert.notStrictEqual(g.finishTime, null);
      });
    });
  });

  const B = window.BRANDING;
  QUnit.module("HexGL — branding ACME", function () {
    QUnit.test("message d'accueil, libellé et nom conformes à la charte", function (assert) {
      assert.ok(B, "branding.js chargé");
      assert.strictEqual(B.welcome, "Bienvenue au ACME Racing Challenge");
      assert.strictEqual(B.startLabel, "DÉMARRER LA COURSE");
      assert.strictEqual(B.name, "ACME");
    });
    QUnit.test("toutes les couleurs appartiennent à la palette de la charte", function (assert) {
      const palette = ["#08090D", "#7628FF", "#315BFF", "#00C4E8", "#FFFFFF", "#E6E8EE"];
      Object.keys(B.colors).forEach(function (k) {
        // Un dégradé est valide si toutes les couleurs hexadécimales qu'il contient sont dans la palette.
        const hexes = B.colors[k].match(/#[0-9a-fA-F]{6}/g) || [];
        assert.true(hexes.length > 0, k + " contient au moins une couleur");
        hexes.forEach(function (h) {
          assert.true(palette.indexOf(h.toUpperCase()) !== -1, k + " = " + h);
        });
      });
    });
    QUnit.test("applyColors pose une variable --brand-<clé> par couleur", function (assert) {
      const posees = {};
      B.applyColors({ style: { setProperty: function (n, v) { posees[n] = v; } } });
      assert.strictEqual(posees["--brand-bg"], "#08090D");
      assert.strictEqual(posees["--brand-primary"], "#7628FF");
      assert.strictEqual(Object.keys(posees).length, Object.keys(B.colors).length);
    });
    QUnit.test("applyTexts remplit logo, message et bouton ; ignore les éléments absents", function (assert) {
      const els = { "brand-logo": {}, "brand-welcome": {}, start: {} };
      B.applyTexts({ getElementById: function (id) { return els[id] || null; } });
      assert.strictEqual(els["brand-logo"].src, "branding/logo.png");
      assert.strictEqual(els["brand-logo"].alt, "ACME");
      assert.strictEqual(els["brand-welcome"].textContent, B.welcome);
      assert.strictEqual(els.start.textContent, "DÉMARRER LA COURSE");
      B.applyTexts({ getElementById: function () { return null; } });
      assert.ok(true, "aucune erreur sans éléments");
    });
  });
})();
