/**
 * Punto de entrada: arma el catálogo, dibuja las secciones y conecta los módulos.
 * Orden de carga (ver index.html): data → core → ui → app.
 */
(function (CB) {
  "use strict";
  const { $, $$ } = CB.dom;
  const R = CB.render;
  const config = CB.data;

  const catalog = CB.catalog.buildCatalog(config);
  if (catalog.errors.length) console.warn("[Nueztra] Revisar data/menu.js:\n" + catalog.errors.join("\n"));
  const { products } = catalog;

  /* ---------- Contenido dinámico ---------- */
  function renderSections() {
    const featured = config.featured.map(n => CB.catalog.findByName(products, n)).filter(Boolean);
    // Tres copias seguidas: el carrusel arranca en la del medio y salta en silencio entre copias (loop sin fin)
    const featHtml = featured.map(R.featured).join("");
    $("#featured").innerHTML = featHtml + featHtml + featHtml;
    $$("#featured .feat").forEach((el, i) => { if (i < featured.length || i >= featured.length * 2) el.setAttribute("aria-hidden", "true"); });
    $("#chips").insertAdjacentHTML("beforeend", catalog.categories.map(R.chip).join(""));
    $("#menuBody").innerHTML = catalog.categories.map(R.category).join("");
    $("#combosGrid").innerHTML = catalog.combos.map(R.combo).join("");
    $("#gallery").innerHTML = config.gallery.map((f, i) => R.galleryItem(f, i, config.instagram)).join("");
    // productos distintos en carta (uno con dos tamaños cuenta una vez)
    $("#productCount").dataset.count = String(catalog.categories.reduce((n, c) => n + c.products.length, 0) + catalog.combos.length);
  }

  /* ---------- Links externos ---------- */
  function wireLinks() {
    const hello = CB.order.whatsappUrl(config.whatsapp, `¡Hola ${config.brand}! 🍰 Quería hacer una consulta.`);
    $$(".js-wa").forEach(a => { a.href = hello; a.target = "_blank"; a.rel = "noopener"; });
    const events = CB.order.whatsappUrl(config.whatsappEventos, `¡Hola ${config.brand}! ✨ Quería consultar por un evento.`);
    $$(".js-wa-eventos").forEach(a => { a.href = events; a.target = "_blank"; a.rel = "noopener"; });
    $$(".js-ig").forEach(a => { a.href = config.instagram; });
    $$(".js-maps").forEach(a => { a.href = config.maps; });
  }

  /* ---------- Estado abierto / cerrado ---------- */
  function renderStatus() {
    const status = CB.schedule.getStatus(CB.schedule.argentinaClock(), config.hours, config.openDays);
    $$(".js-status").forEach(el => {
      el.classList.toggle("is-open", status.open);
      $("b", el).textContent = status.label;
    });
  }

  /* ---------- Si una imagen falla, mostrar el logo en su lugar ---------- */
  document.addEventListener("error", e => {
    const img = e.target;
    if (img.tagName !== "IMG" || img.dataset.fallback) return;
    img.dataset.fallback = "1";
    img.src = "img/nueztra-logo.png?v=4";
    img.classList.add("is-fallback");
  }, true);

  /* ---------- Las fotos aparecen con un fundido suave cuando terminan de cargar ---------- */
  document.addEventListener("load", e => {
    if (e.target.tagName === "IMG") e.target.classList.add("is-ready");
  }, true);
  function markLoadedImages() {
    $$("img").forEach(img => { if (img.complete && img.naturalWidth) img.classList.add("is-ready"); });
  }

  /* ---------- Carrusel de destacados ---------- */
  function wireRail() {
    const rail = $("#featured");
    // Loop: el contenido está repetido 3 veces. Siempre nos quedamos en la copia del medio:
    // cuando el scroll se va a la primera o a la tercera, saltamos una copia entera sin animación.
    const setWidth = () => (rail.children.length / 3) * step();
    const step = () => { const c = rail.querySelector(".feat"); return c ? c.offsetWidth + parseFloat(getComputedStyle(rail).columnGap || 0) : 300; };
    const jump = left => { rail.style.scrollSnapType = "none"; rail.scrollLeft = left; requestAnimationFrame(() => { rail.style.scrollSnapType = ""; }); };
    const recenter = () => {
      const w = setWidth();
      if (rail.scrollLeft < w * 0.5) jump(rail.scrollLeft + w);
      else if (rail.scrollLeft > w * 1.5) jump(rail.scrollLeft - w);
    };
    jump(setWidth());
    let t = 0, target = null;
    // Cuando el carrusel deja de moverse: se libera la flecha y se vuelve a la copia del medio
    const settle = () => { target = null; recenter(); };
    rail.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(settle, 160); }, { passive: true });
    window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(recenter, 200); });
    // Cada flecha corre exactamente una tarjeta
    $$("[data-rail]").forEach(b => b.addEventListener("click", () => {
      // Va a la tarjeta siguiente exacta (aunque se toque rápido dos veces seguidas)
      clearTimeout(t);
      const st = step();
      if (target === null) { recenter(); target = Math.round(rail.scrollLeft / st); }
      target += Number(b.dataset.rail);
      rail.scrollTo({ left: target * st, behavior: "smooth" });
      t = setTimeout(settle, 900);
    }));
  }

  /* ---------- "Qué incluye" / "Más info": muestra el texto sobre la foto ---------- */
  function wireInfo() {
    document.addEventListener("click", e => {
      const btn = e.target.closest(".info-toggle");
      if (!btn) return;
      const card = btn.closest(".combo, .party");
      const open = !card.classList.contains("is-open");
      card.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      const label = btn.querySelector("span");
      if (label) label.textContent = open ? "Cerrar" : (card.classList.contains("combo") ? "Qué incluye" : "Más info");
    });
  }

  /* ---------- Inicio ---------- */
  CB.effects.preloader();
  renderSections();
  markLoadedImages();
  wireLinks();
  renderStatus();
  setInterval(renderStatus, 60 * 1000);
  wireRail();
  wireInfo();

  let storage = null;
  try { storage = window.localStorage; } catch (e) { /* navegación privada o almacenamiento bloqueado */ }
  const cart = CB.cart.createCart({ products, storage });
  CB.orderUI.initOrderUI({ cart, products, config });
  CB.reservations.initReservations({ config });
  CB.nav.initNav();
  CB.menuFilter.initMenuFilter();

  CB.effects.splitTitles();
  CB.effects.observeReveals();
  CB.effects.tilt();
  CB.effects.parallax();
  CB.effects.ripples();
  CB.effects.scrollProgress();
  CB.waves.initWaves();

  /* Si se entra con un ancla (#menu, #combos…), ir a esa sección una vez dibujado todo */
  if (location.hash.length > 1) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) requestAnimationFrame(() => { target.scrollIntoView(); requestAnimationFrame(CB.effects.revealVisible); });
  }
  window.addEventListener("load", () => CB.effects.revealVisible(), { once: true });
})(window.CoffeeBreak = window.CoffeeBreak || {});
