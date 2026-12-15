/**
 * Utilidades puras (sin DOM). Testeadas en tests/utils.test.js
 */
(function (CB) {
  "use strict";

  /** Formatea un número como precio en pesos argentinos: 12223 → "$12.223" */
  function money(value) {
    const n = Math.round(Number(value) || 0);
    const sign = n < 0 ? "-" : "";
    return sign + "$" + Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  /** Convierte texto a un identificador seguro: "Café Bombón" → "cafe-bombon" */
  function slug(text) {
    return String(text)
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  /** Escapa texto para insertarlo de forma segura dentro de HTML */
  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, ch => HTML_ESCAPES[ch]);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  CB.utils = Object.freeze({ money, slug, escapeHtml, clamp });
})(window.CoffeeBreak = window.CoffeeBreak || {});
