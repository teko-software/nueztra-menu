/**
 * Animaciones y micro-interacciones.
 * Con "reducir movimiento" se mantienen fundidos y recorridos cortos (definidos en CSS),
 * y se desactivan parallax, inclinación 3D y la foto que vuela al carrito.
 */
(function (CB) {
  "use strict";
  const { $, $$, prefersReducedMotion, isFinePointer } = CB.dom;

  /* ---------- Pantalla de carga: la taza se llena con el progreso real ---------- */
  const MIN_LOADER_MS = 1600;   // tiempo mínimo para que la animación se aprecie
  const MAX_LOADER_MS = 7000;   // nunca bloquear más que esto

  /**
   * Espera fuentes, foto de portada y carga completa de la página antes de mostrarla.
   * @param {() => void} onReady  se llama justo cuando la portada empieza su animación de entrada
   */
  function preloader(onReady = () => {}) {
    const el = $("#preloader");
    const pct = $("#loadPct");
    const root = document.documentElement;
    if (!el) { root.classList.add("is-loaded"); onReady(); return; }

    // Al recargar, empezar siempre desde arriba (salvo que se entre con un #ancla)
    if ("scrollRestoration" in history && location.hash.length <= 1) {
      history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
    }

    const heroImg = $(".hero__bg img");
    const tasks = [
      document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
      heroImg && heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve(),
      document.readyState === "complete" ? Promise.resolve() : new Promise(r => window.addEventListener("load", r, { once: true }))
    ];
    let done = 0;
    tasks.forEach(t => t.then(() => { done++; }));

    const start = performance.now();
    let shown = 0, finished = false;
    function frame(now) {
      if (finished) return;
      const elapsed = now - start;
      const real = done / tasks.length;                        // progreso real de carga
      const byTime = Math.min(1, elapsed / MIN_LOADER_MS);     // no avanzar más rápido que el mínimo
      const target = elapsed > MAX_LOADER_MS ? 1 : Math.min(real, byTime);
      shown += (target - shown) * 0.12;
      if (target === 1 && shown > 0.995) shown = 1;
      el.style.setProperty("--p", shown.toFixed(3));
      pct.textContent = `${Math.round(shown * 100)}%`;
      if (shown >= 1) { finish(); return; }
      requestAnimationFrame(frame);
    }
    function finish() {
      finished = true;
      setTimeout(() => {
        el.classList.add("is-done");
        root.classList.add("is-loaded");
        el.setAttribute("aria-hidden", "true");
        onReady();
        setTimeout(() => el.remove(), 1300);
      }, 250);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Títulos que aparecen palabra por palabra ---------- */
  function splitTitles() {
    $$("[data-split]").forEach(title => {
      const words = [];
      const walk = (node, inEm) => {
        node.childNodes.forEach(child => {
          if (child.nodeType === Node.TEXT_NODE) {
            child.textContent.split(/(\s+)/).forEach(part => {
              if (part.trim()) words.push({ text: part, em: inEm });
              else if (part) words.push({ space: true });
            });
          } else if (child.nodeName === "BR") words.push({ br: true });
          else walk(child, inEm || child.nodeName === "EM");
        });
      };
      walk(title, false);
      title.setAttribute("aria-label", title.textContent.replace(/\s+/g, " ").trim());
      // Une la puntuación (o cualquier texto sin espacio previo) a la palabra anterior
      // para que "break," nunca se separe en dos renglones.
      const tokens = [];
      words.forEach(w => {
        const prev = tokens[tokens.length - 1];
        const html = w.text !== undefined
          ? (w.em ? `<em>${CB.utils.escapeHtml(w.text)}</em>` : CB.utils.escapeHtml(w.text))
          : null;
        if (html !== null && prev && prev.html !== undefined) prev.html += html;
        else tokens.push(html !== null ? { html } : w);
      });
      let i = 0;
      title.innerHTML = tokens.map(t => {
        if (t.space) return " ";
        if (t.br) return "<br>";
        return `<span class="w" aria-hidden="true"><span style="--w:${i++}">${t.html}</span></span>`;
      }).join("");
    });
  }

  /* ---------- Aparición al hacer scroll ---------- */
  let observer;
  function observeReveals(root = document) {
    const targets = $$(".reveal, .stagger, [data-split], .counter", root).filter(el => !el.classList.contains("in"));
    if (!("IntersectionObserver" in window)) {
      targets.forEach(el => {
        el.classList.add("in");
        if (el.classList.contains("counter")) countUp(el);
      });
      return;
    }
    observer = observer || new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        if (entry.target.classList.contains("counter")) countUp(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -10% 0px" });
    targets.forEach(el => observer.observe(el));
  }

  /** Revela al instante lo que ya está en pantalla (p. ej. al entrar con un link a #menu) */
  function revealVisible() {
    const vh = window.innerHeight;
    $$(".reveal, .stagger, [data-split], .counter").forEach(el => {
      if (el.classList.contains("in")) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        el.classList.add("in");
        if (el.classList.contains("counter")) countUp(el);
        if (observer) observer.unobserve(el);
      }
    });
  }

  /* ---------- Contadores ---------- */
  function countUp(el) {
    const target = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const out = $("b", el);
    const prefix = el.dataset.prefix || "";
    const format = v => prefix + v.toLocaleString("es-AR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    const duration = 1600, start = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      out.textContent = format(target * eased);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Inclinación 3D en tarjetas destacadas ---------- */
  function tilt(root = document) {
    if (prefersReducedMotion() || !isFinePointer()) return;
    $$("[data-tilt]", root).forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
        card.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
        card.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ---------- Parallax (granos de café, fondos) y movimiento del hero con el mouse ---------- */
  function parallax() {
    if (prefersReducedMotion()) return;
    const items = $$("[data-speed]");
    const hero = $(".hero__visual");
    let ticking = false;
    const update = () => {
      const vh = window.innerHeight;
      items.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const offset = (r.top + r.height / 2 - vh / 2) * Number(el.dataset.speed);
        el.style.setProperty("--py", `${offset.toFixed(1)}px`);
      });
      ticking = false;
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();

    if (hero && isFinePointer()) {
      $(".hero").addEventListener("pointermove", e => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        hero.style.setProperty("--mx", x.toFixed(3));
        hero.style.setProperty("--my", y.toFixed(3));
      });
    }
  }

  /* ---------- La foto "vuela" hasta el carrito ---------- */
  function flyToCart(fromEl, toEl) {
    if (!fromEl || !toEl || prefersReducedMotion()) return Promise.resolve();
    const src = fromEl.querySelector("img");
    const a = (src || fromEl).getBoundingClientRect();
    const b = toEl.getBoundingClientRect();
    if (!a.width || !b.width) return Promise.resolve();
    const ghost = document.createElement("div");
    ghost.className = "fly";
    if (src) ghost.style.backgroundImage = `url("${src.currentSrc || src.src}")`;
    const size = 72;
    ghost.style.left = `${a.left + a.width / 2 - size / 2}px`;
    ghost.style.top = `${a.top + a.height / 2 - size / 2}px`;
    document.body.appendChild(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = ghost.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(.8)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0.4 }
    ], { duration: 750, easing: "cubic-bezier(.45,0,.2,1)" });
    return anim.finished.then(() => ghost.remove(), () => ghost.remove());
  }

  /* ---------- Onda al tocar botones ---------- */
  function ripples() {
    document.addEventListener("pointerdown", e => {
      const btn = e.target.closest(".btn, .add, .chip");
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const dot = document.createElement("span");
      dot.className = "ripple";
      const size = Math.max(r.width, r.height) * 2;
      dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      btn.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove());
    });
  }

  /* ---------- Barra de progreso de lectura + botón "volver arriba" que se llena ---------- */
  function scrollProgress() {
    const bar = $("#progress");
    const top = $("#toTop");
    const ring = top && $(".to-top__ring circle:last-child", top);
    const length = ring ? 2 * Math.PI * Number(ring.getAttribute("r")) : 0;
    if (ring) { ring.style.strokeDasharray = length; }
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (bar) bar.style.transform = `scaleX(${p})`;
      if (top) top.classList.toggle("show", window.scrollY > window.innerHeight * 1.2);
      if (ring) ring.style.strokeDashoffset = String(length * (1 - p));
      ticking = false;
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    if (top) top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" }));
    update();
  }

  CB.effects = Object.freeze({ preloader, splitTitles, observeReveals, revealVisible, tilt, parallax, flyToCart, ripples, scrollProgress });
})(window.CoffeeBreak = window.CoffeeBreak || {});
