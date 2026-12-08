/* main.js — Comportamiento común a todas las páginas
   · Menú móvil (progresivo: sin JS el menú queda siempre visible)
   · Animación de aparición al hacer scroll
   · Año actual en el pie de página */
(function () {
  "use strict";

  /* ---------- Menú móvil ---------- */
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("site-nav");

  if (toggle && nav) {
    var desktop = window.matchMedia("(min-width: 1024px)");

    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      nav.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Escape cierra el menú y devuelve el foco al botón
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Cerrar al elegir un enlace o al pasar a escritorio
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    var onChange = function () { if (desktop.matches) setOpen(false); };
    if (desktop.addEventListener) desktop.addEventListener("change", onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  /* ---------- Aparición al hacer scroll ---------- */
  var observer = null;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
  }

  // Se expone para que el catálogo (contenido dinámico) también la use.
  window.observeReveals = function (root) {
    var items = (root || document).querySelectorAll(".reveal:not(.is-visible)");
    Array.prototype.forEach.call(items, function (el) {
      if (observer) observer.observe(el);
      else el.classList.add("is-visible");
    });
  };
  window.observeReveals(document);

  /* ---------- Año del pie ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
