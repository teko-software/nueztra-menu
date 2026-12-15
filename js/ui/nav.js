/**
 * Barra de navegación: fondo al hacer scroll, logo según fondo, link activo y menú móvil.
 */
(function (CB) {
  "use strict";
  const { $, $$ } = CB.dom;

  function initNav() {
    const nav = $("#nav");
    const logo = $(".nav__brand img", nav);
    const burger = $("#burger");
    const links = $$(".nav__links a", nav);
    const sections = links.map(a => document.querySelector(a.getAttribute("href")));

    const setOpen = open => {
      nav.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      update();
    };

    function update() {
      const solid = window.scrollY > 40 || nav.classList.contains("menu-open");
      nav.classList.toggle("is-solid", solid);
      const wanted = solid ? logo.dataset.dark : logo.dataset.light;
      if (!logo.src.endsWith(wanted)) logo.src = wanted;

      let active = -1;
      sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < window.innerHeight * 0.35) active = i; });
      links.forEach((a, i) => {
        a.classList.toggle("is-active", i === active);
        if (i === active) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }

    burger.addEventListener("click", () => setOpen(!nav.classList.contains("menu-open")));
    links.forEach(a => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("menu-open")) { setOpen(false); burger.focus(); } });

    let ticking = false;
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { update(); ticking = false; }); } }, { passive: true });
    update();
    return { update };
  }

  CB.nav = Object.freeze({ initNav });
})(window.CoffeeBreak = window.CoffeeBreak || {});
