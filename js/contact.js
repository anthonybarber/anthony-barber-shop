/* contact.js — Validación del formulario de contacto
   Combina la validación nativa de HTML5 (required, pattern, type, minlength…)
   con la API Constraint Validation de JavaScript para mostrar mensajes de
   error claros, accesibles (aria-invalid, aria-describedby, región con foco). */
(function () {
  "use strict";

  var form = document.getElementById("contact-form");
  if (!form) return;

  var summary = document.getElementById("form-summary");
  var summaryList = document.getElementById("summary-list");
  var success = document.getElementById("form-success");
  var fields = Array.prototype.slice.call(
    form.querySelectorAll("input:not([type=submit]), select, textarea")
  );

  var DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var OPEN_HOUR = 9;                       // 9:00 a. m.
  var LAST_SLOT = { 6: 17 };               // sábado: última cita 5:00 p. m. (cierra 6:00 p. m.)
  var LAST_SLOT_DEFAULT = 18;              // lunes a viernes: última cita 6:00 p. m. (cierra 7:00 p. m.)

  /* ---------- Mensajes de error por campo y tipo de fallo ---------- */
  var MESSAGES = {
    nombre: {
      valueMissing: "Escribe tu nombre completo.",
      tooShort: "El nombre es muy corto: usa al menos 3 caracteres.",
      patternMismatch: "El nombre no puede contener números."
    },
    telefono: {
      valueMissing: "Escribe tu número de teléfono.",
      patternMismatch: "Teléfono no válido. Usa un número dominicano, por ejemplo 809-555-0142."
    },
    email: {
      valueMissing: "Escribe tu correo electrónico.",
      typeMismatch: "Correo no válido. Debe tener el formato nombre@dominio.com.",
      patternMismatch: "Correo no válido. Debe tener el formato nombre@dominio.com."
    },
    servicio: { valueMissing: "Selecciona el servicio que deseas." },
    fecha: {
      valueMissing: "Elige la fecha de tu cita.",
      badInput: "La fecha no es válida.",
      rangeUnderflow: "La fecha no puede ser anterior a hoy."
    },
    hora: { valueMissing: "Elige la hora de tu cita." },
    acepto: { valueMissing: "Debes aceptar el uso de tus datos para poder continuar." }
  };

  /* ---------- Utilidades de fecha ---------- */
  function pad(n) { return n < 10 ? "0" + n : String(n); }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function parseLocalDate(iso) {
    var p = iso.split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function formatDate(iso) {
    var d = parseLocalDate(iso);
    var months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
      "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return DAYS[d.getDay()] + " " + d.getDate() + " de " + months[d.getMonth()] + " de " + d.getFullYear();
  }

  function formatTime(hhmm) {
    var h = Number(hhmm.split(":")[0]);
    return (h % 12 === 0 ? 12 : h % 12) + ":00 " + (h < 12 ? "a. m." : "p. m.");
  }

  /* ---------- Reglas propias (fecha/hora dentro del horario) ---------- */
  function applyCustomRules() {
    var fecha = form.elements.fecha;
    var hora = form.elements.hora;
    fecha.setCustomValidity("");
    hora.setCustomValidity("");

    if (!fecha.value) return;

    var day = parseLocalDate(fecha.value).getDay();
    if (day === 0) {
      fecha.setCustomValidity("Los domingos estamos cerrados. Elige de lunes a sábado.");
      return;
    }

    if (hora.value) {
      var hour = Number(hora.value.split(":")[0]);
      var last = LAST_SLOT[day] !== undefined ? LAST_SLOT[day] : LAST_SLOT_DEFAULT;
      if (hour < OPEN_HOUR || hour > last) {
        hora.setCustomValidity("El " + DAYS[day] + " la última cita es a las " + formatTime(pad(last) + ":00") + " Elige una hora más temprano.");
      }
    }
  }

  /* ---------- Mensaje de error de un campo ---------- */
  function errorFor(field) {
    if (field.validity.valid) return "";
    if (field.validity.customError) return field.validationMessage;

    var map = MESSAGES[field.name] || {};
    for (var key in map) {
      if (field.validity[key]) return map[key];
    }
    return field.validationMessage || "Revisa este campo.";
  }

  function showFieldState(field, message) {
    var wrapper = field.closest(".field");
    var box = document.getElementById(field.id + "-error");
    var invalid = message !== "";

    wrapper.classList.toggle("is-invalid", invalid);
    wrapper.classList.toggle("is-valid", !invalid && field.value !== "" && field.required);
    field.setAttribute("aria-invalid", invalid ? "true" : "false");
    if (box) box.textContent = message;
  }

  function validateField(field) {
    applyCustomRules();
    var message = errorFor(field);
    showFieldState(field, message);
    return message === "";
  }

  /* ---------- Resumen de errores ---------- */
  function labelOf(field) {
    if (field.name === "acepto") return "Aceptación de datos";
    var label = form.querySelector('label[for="' + field.id + '"]');
    if (!label) return field.name;
    return label.firstChild.textContent.replace(/\s+/g, " ").trim();
  }

  function showSummary(invalidFields) {
    summaryList.innerHTML = "";
    invalidFields.forEach(function (field) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + field.id;
      a.textContent = labelOf(field) + ": " + errorFor(field);
      a.addEventListener("click", function (e) {
        e.preventDefault();
        field.focus();
      });
      li.appendChild(a);
      summaryList.appendChild(li);
    });
    summary.classList.add("is-visible");
    summary.focus();
  }

  function hideSummary() {
    summary.classList.remove("is-visible");
    summaryList.innerHTML = "";
  }

  /* ---------- Eventos ---------- */
  fields.forEach(function (field) {
    // Valida al salir del campo…
    field.addEventListener("blur", function () {
      if (field.value !== "" || field.closest(".field").classList.contains("is-invalid")) {
        validateField(field);
      }
    });
    // …y corrige en vivo cuando ya había un error.
    var live = field.type === "checkbox" || field.tagName === "SELECT" ? "change" : "input";
    field.addEventListener(live, function () {
      if (field.closest(".field").classList.contains("is-invalid")) validateField(field);
    });
  });

  // Fecha y hora dependen una de la otra (horario del sábado)
  ["fecha", "hora"].forEach(function (name) {
    form.elements[name].addEventListener("change", function () {
      ["fecha", "hora"].forEach(function (n) {
        var f = form.elements[n];
        if (f.value !== "" || f.closest(".field").classList.contains("is-invalid")) validateField(f);
      });
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    applyCustomRules();

    var invalidFields = fields.filter(function (field) {
      return !validateField(field);
    });

    if (invalidFields.length) {
      showSummary(invalidFields);
      return;
    }

    hideSummary();
    showSuccess();
  });

  form.addEventListener("reset", function () {
    fields.forEach(function (f) { showFieldState(f, ""); f.closest(".field").classList.remove("is-valid"); });
    hideSummary();
  });

  /* ---------- Fecha mínima: hoy ---------- */
  form.elements.fecha.min = todayISO();

  /* ---------- Contador de caracteres ---------- */
  var msg = form.elements.mensaje;
  var count = document.getElementById("mensaje-count");
  function updateCount() { count.textContent = msg.value.length + " / " + msg.maxLength; }
  msg.addEventListener("input", updateCount);
  updateCount();

  /* ---------- Servicio preseleccionado desde el catálogo (?servicio=s01) ---------- */
  var wanted = new URLSearchParams(location.search).get("servicio");
  if (wanted && form.elements.servicio.querySelector('option[value="' + wanted + '"]')) {
    form.elements.servicio.value = wanted;
  }

  /* ---------- Confirmación ---------- */
  function showSuccess() {
    var servicio = form.elements.servicio;
    document.getElementById("ok-nombre").textContent = form.elements.nombre.value.trim();
    document.getElementById("ok-servicio").textContent = servicio.options[servicio.selectedIndex].text;
    document.getElementById("ok-fecha").textContent =
      formatDate(form.elements.fecha.value) + ", " + formatTime(form.elements.hora.value);
    document.getElementById("ok-telefono").textContent = form.elements.telefono.value.trim();

    form.hidden = true;
    success.classList.add("is-visible");
    success.focus();
  }

  document.getElementById("new-request").addEventListener("click", function () {
    form.reset();
    updateCount();
    success.classList.remove("is-visible");
    form.hidden = false;
    form.elements.nombre.focus();
  });

  /* ---------- Tabla de horarios: resalta el día de hoy ---------- */
  var today = String(new Date().getDay());
  var row = document.querySelector('#horarios-table tbody tr[data-day="' + today + '"]');
  if (row) row.classList.add("is-today");
})();
