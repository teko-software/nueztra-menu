/**
 * Sección Cumples: elegir tipo de festejo, completar la reserva y abrir WhatsApp con el mensaje listo.
 */
(function (CB) {
  "use strict";
  const { $, $$, prefersReducedMotion } = CB.dom;
  const { RESERVATION_TYPES, validateReservation, buildReservationMessage, whatsappUrl } = CB.order;

  const toISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  function initReservations({ config }) {
    const form = $("#reserveForm");
    if (!form) return;
    const error = $("#reserveError");
    const people = form.elements.people;
    const peopleLabel = $("#peopleLabel");

    form.elements.date.min = toISO(new Date());

    function applyType(type) {
      const t = RESERVATION_TYPES[type];
      peopleLabel.textContent = t.unit;
      people.min = String(t.min);
      if (Number(people.value) < t.min) people.value = String(t.min);
      $$(".party", document).forEach(card => card.classList.toggle("is-selected", card.dataset.type === type));
    }

    form.addEventListener("change", e => {
      if (e.target.name === "type") applyType(e.target.value);
      error.hidden = true;
    });

    // Los botones de cada tarjeta preseleccionan el tipo y llevan al formulario
    $$("[data-reserve]").forEach(btn => btn.addEventListener("click", () => {
      const type = btn.dataset.reserve;
      const radio = form.querySelector(`input[name="type"][value="${type}"]`);
      radio.checked = true;
      applyType(type);
      form.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
      form.classList.remove("is-highlight");
      void form.offsetWidth;
      form.classList.add("is-highlight");
      setTimeout(() => form.elements.date.focus({ preventScroll: true }), 600);
    }));

    form.addEventListener("submit", e => {
      e.preventDefault();
      const data = {
        type: form.elements.type.value,
        date: form.elements.date.value,
        people: Number(form.elements.people.value),
        name: form.elements.name.value,
        note: form.elements.note.value
      };
      const errors = validateReservation(data);
      if (errors.length) {
        error.textContent = errors[0];
        error.hidden = false;
        return;
      }
      error.hidden = true;
      const phone = RESERVATION_TYPES[data.type].line === "eventos" && config.whatsappEventos ? config.whatsappEventos : config.whatsapp;
      window.open(whatsappUrl(phone, buildReservationMessage(data, config.brand)), "_blank", "noopener");
    });

    applyType(form.elements.type.value);
  }

  CB.reservations = Object.freeze({ initReservations });
})(window.CoffeeBreak = window.CoffeeBreak || {});
