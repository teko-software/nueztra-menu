/**
 * Olas entre secciones: cuando aparecen en pantalla, se "sirven" desde una línea plana
 * con un vaivén suave (como un líquido que se asienta) y después quedan quietas.
 */
(function (CB) {
  "use strict";
  const { $$ } = CB.dom;

  const BASE = 40;          // altura media dentro del viewBox 1440×80
  const DURATION = 1900;    // ms

  /**
   * Genera el trazo de la ola con una amplitud dada (1 = forma final, 0 = línea recta).
   * @param {number} a  amplitud
   * @param {"top"|"bottom"} side  "top": la ola rellena hacia arriba; "bottom": hacia abajo
   */
  function wavePath(a, side) {
    const y = d => (BASE + d * a).toFixed(2);
    if (side === "top") {
      return `M0 0V${BASE}C160 ${y(30)} 320 ${y(40)} 480 ${y(20)}S800 ${y(-30)} 960 ${y(-10)}S1280 ${y(40)} 1440 ${y(20)}V0Z`;
    }
    return `M0 80V${BASE}C160 ${y(-30)} 320 ${y(-40)} 480 ${y(-20)}S800 ${y(30)} 960 ${y(10)}S1280 ${y(-40)} 1440 ${y(-20)}V80Z`;
  }

  /** Resorte amortiguado: arranca en 0, se pasa un poco, rebota y se asienta en 1 */
  function settle(t) {
    return 1 - Math.exp(-4.2 * t) * Math.cos(9.5 * t);
  }

  function initWaves() {
    const waves = $$("svg.wave").map(svg => {
      const path = svg.querySelector("path");
      const side = svg.classList.contains("wave--bottom") ? "bottom" : "top";
      return { svg, path, side };
    });
    if (!waves.length || !("IntersectionObserver" in window)) return;

    // Empiezan planas y se animan al entrar en pantalla
    waves.forEach(w => w.path.setAttribute("d", wavePath(0, w.side)));

    const play = w => {
      const start = performance.now();
      const tick = now => {
        const t = Math.min(1, (now - start) / DURATION);
        w.path.setAttribute("d", wavePath(t < 1 ? settle(t * 1.6) : 1, w.side));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const w = waves.find(x => x.svg === entry.target);
        io.unobserve(entry.target);
        play(w);
      });
    }, { threshold: 0.6 });
    waves.forEach(w => io.observe(w.svg));
  }

  CB.waves = Object.freeze({ initWaves, wavePath, settle });
})(window.CoffeeBreak = window.CoffeeBreak || {});
