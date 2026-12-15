/**
 * Navegación dentro del menú: chips de categoría con indicador deslizante,
 * resaltado automático según la sección visible y buscador.
 */
(function (CB) {
  "use strict";
  const { $, $$, prefersReducedMotion } = CB.dom;
  const { slug } = CB.utils;

  function initMenuFilter() {
    const chipsBox = $("#chips");
    const indicator = $(".chips__indicator", chipsBox);
    const search = $("#search");
    const empty = $("#empty");
    const behavior = () => (prefersReducedMotion() ? "auto" : "smooth");
    let current = "";

    function moveIndicator(chip) {
      if (!chip || !indicator) return;
      indicator.style.width = `${chip.offsetWidth}px`;
      indicator.style.transform = `translateX(${chip.offsetLeft}px)`;
    }

    function setActive(id) {
      if (id === current) return;
      current = id;
      $$(".chip", chipsBox).forEach(chip => {
        const on = chip.dataset.cat === id;
        chip.classList.toggle("is-active", on);
        chip.setAttribute("aria-pressed", String(on));
        if (on) {
          moveIndicator(chip);
          const left = chip.offsetLeft - chipsBox.clientWidth / 2 + chip.offsetWidth / 2;
          chipsBox.scrollTo({ left, behavior: behavior() });
        }
      });
    }

    chipsBox.addEventListener("click", e => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      const target = $(`#cat-${chip.dataset.cat}`);
      if (target) target.scrollIntoView({ behavior: behavior() });
      setActive(chip.dataset.cat);
    });

    function spy() {
      const line = 200;
      let id = "";
      $$(".cat:not(.is-hidden)").forEach(sec => { if (sec.getBoundingClientRect().top <= line) id = sec.dataset.cat; });
      setActive(id || ($(".cat:not(.is-hidden)") || {}).dataset?.cat || "");
    }
    let ticking = false;
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { spy(); ticking = false; }); } }, { passive: true });
    window.addEventListener("resize", () => moveIndicator($(".chip.is-active", chipsBox)));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveIndicator($(".chip.is-active", chipsBox)));

    /* "Ver más / Ver menos" en listas largas */
    $("#menuBody").addEventListener("click", e => {
      const btn = e.target.closest("[data-more]");
      if (!btn) return;
      const list = document.getElementById(btn.dataset.more);
      const expand = list.classList.contains("is-collapsed");
      list.classList.toggle("is-collapsed", !expand);
      list.classList.toggle("is-expanded", expand);
      btn.setAttribute("aria-expanded", String(expand));
      $(".more__txt", btn).textContent = expand ? "Ver menos" : `Ver ${btn.dataset.hidden} opciones más`;
      if (!expand) {
        // al cerrar, que el botón quede a la vista (si no, la página "salta" hacia abajo)
        btn.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
      spy();
    });

    /* Buscador: filtra tarjetas y filas, oculta categorías vacías */
    let debounce;
    search.addEventListener("input", () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        const q = slug(search.value);
        let total = 0;
        // mientras se busca, se muestran también los productos de las listas plegadas
        $("#menuBody").classList.toggle("is-searching", Boolean(q));
        $$(".cat").forEach(sec => {
          let visible = 0;
          $$("[data-search]", sec).forEach(item => {
            const ok = !q || item.dataset.search.includes(q);
            item.classList.toggle("is-hidden", !ok);
            visible += ok ? 1 : 0;
          });
          $$(".cards, .list", sec).forEach(group => group.classList.toggle("is-hidden", !$("[data-search]:not(.is-hidden)", group)));
          sec.classList.toggle("is-hidden", visible === 0);
          if (visible) $$(".reveal, .stagger", sec).forEach(el => el.classList.add("in"));
          $$(".chip", chipsBox).forEach(c => { if (c.dataset.cat === sec.dataset.cat) c.classList.toggle("is-dim", visible === 0); });
          total += visible;
        });
        empty.hidden = total > 0;
        $("#searchCount").textContent = q ? `${total} resultado${total === 1 ? "" : "s"}` : "";
        spy();
      }, 120);
    });

    spy();
    requestAnimationFrame(() => moveIndicator($(".chip.is-active", chipsBox)));
  }

  CB.menuFilter = Object.freeze({ initMenuFilter });
})(window.CoffeeBreak = window.CoffeeBreak || {});
