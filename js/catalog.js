/* catalog.js — Catálogo dinámico
   Carga datos.xml y catalogo.xsl, los transforma con XSLTProcessor y
   muestra el resultado en #catalog-output.

   En navegadores sin XSLT nativo (p. ej. Chrome desde noviembre de 2026),
   js/xslt-polyfill.min.js reemplaza a window.XSLTProcessor; en los demás
   se usa el nativo (window.xsltUsePolyfillOnlyIfNeeded = true). */
(function () {
  "use strict";

  var XML_URL = "datos.xml";
  var XSL_URL = "catalogo.xsl";
  var CATEGORIES = ["todos", "cabello", "barba", "combo", "cuidado"];

  var output = document.getElementById("catalog-output");
  var counter = document.getElementById("result-count");
  var filters = document.getElementById("filters");
  if (!output) return;

  var xmlDoc = null;
  var processor = null;

  /* ---------- Utilidades ---------- */
  function fetchXml(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error("No se pudo cargar " + url + " (HTTP " + res.status + ")");
      return res.text();
    }).then(function (text) {
      var doc = new DOMParser().parseFromString(text, "application/xml");
      if (doc.getElementsByTagName("parsererror").length) {
        throw new Error("El archivo " + url + " no es un XML bien formado.");
      }
      return doc;
    });
  }

  // Con el polyfill, el motor Wasm se compila de forma asíncrona.
  function engineReady() {
    return typeof window.xsltPolyfillReady === "function"
      ? window.xsltPolyfillReady()
      : Promise.resolve();
  }

  function showError(err) {
    output.setAttribute("aria-busy", "false");
    output.innerHTML = "";
    var box = document.createElement("div");
    box.className = "status-box status-box--error";
    box.setAttribute("role", "alert");

    var msg = document.createElement("p");
    msg.textContent = "No pudimos cargar el catálogo en este momento.";
    box.appendChild(msg);

    var detail = document.createElement("p");
    detail.textContent = location.protocol === "file:"
      ? "Estás abriendo la página como archivo local (file://). Usa un servidor local o GitHub Pages para que el navegador pueda leer datos.xml."
      : "Detalle: " + (err && err.message ? err.message : err);
    box.appendChild(detail);

    var link = document.createElement("a");
    link.href = "contact.html";
    link.textContent = "Contáctanos para conocer los servicios";
    box.appendChild(link);

    output.appendChild(box);
    if (counter) counter.textContent = "";
    if (window.console) console.error("[catalogo]", err);
  }

  /* ---------- Render ---------- */
  function render(category) {
    processor.setParameter(null, "categoria", category);
    var fragment = processor.transformToFragment(xmlDoc, document);

    output.replaceChildren(fragment);
    output.setAttribute("aria-busy", "false");

    var grid = output.querySelector(".service-grid");
    var total = grid ? Number(grid.getAttribute("data-total")) : 0;
    if (counter) {
      counter.textContent = total === 1
        ? "Mostrando 1 servicio."
        : "Mostrando " + total + " servicios.";
    }

    if (typeof window.observeReveals === "function") window.observeReveals(output);
  }

  function setActiveChip(category) {
    if (!filters) return;
    Array.prototype.forEach.call(filters.querySelectorAll(".chip"), function (chip) {
      chip.setAttribute("aria-pressed", String(chip.getAttribute("data-cat") === category));
    });
  }

  function initialCategory() {
    var cat = new URLSearchParams(location.search).get("cat");
    return CATEGORIES.indexOf(cat) !== -1 ? cat : "todos";
  }

  /* ---------- Arranque ---------- */
  if (typeof window.XSLTProcessor === "undefined") {
    showError(new Error("Tu navegador no admite XSLT."));
    return;
  }

  Promise.all([fetchXml(XML_URL), fetchXml(XSL_URL), engineReady()])
    .then(function (results) {
      xmlDoc = results[0];
      processor = new XSLTProcessor();
      processor.importStylesheet(results[1]);

      var category = initialCategory();
      setActiveChip(category);
      render(category);

      if (filters) {
        filters.hidden = false;
        filters.addEventListener("click", function (e) {
          var chip = e.target.closest(".chip");
          if (!chip) return;
          var cat = chip.getAttribute("data-cat");
          setActiveChip(cat);
          render(cat);
          if (window.history && history.replaceState) {
            history.replaceState(null, "", cat === "todos" ? "catalog.html" : "catalog.html?cat=" + cat);
          }
        });
      }
    })
    .catch(showError);
})();
