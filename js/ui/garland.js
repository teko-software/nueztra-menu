/**
 * Guirnalda navideña que cuelga siguiendo la ola del pie (la división entre el blanco y el bordó).
 * Se dibuja en SVG sobre la misma curva que usa waves.js (forma final, viewBox 1440×80),
 * escalada al ancho real de la pantalla, y se vuelve a dibujar si cambia el ancho.
 * Cuando la ola termina de asentarse, la guirnalda se desenrolla de izquierda a derecha
 * (un recorte que se abre a lo largo de la ola) y las bolitas y moños caen y se hamacan
 * a medida que el recorte pasa por su lugar.
 */
(function () {
  "use strict";

  // Puntos de la ola del pie ya asentada: 3 curvas cúbicas (inicio, control, control, fin)
  const CURVE = [[0, 40], [160, 70], [320, 80], [480, 60], [640, 40], [800, 10], [960, 30], [1120, 50], [1280, 80], [1440, 60]];
  const GREENS = ["#2E5230", "#3B6538", "#4C7A44", "#62904F", "#7AA35F"];
  const LIGHTS = ["#FFD36B", "#FFB27A", "#FFF1B8", "#F58C6C"];
  const BALLS = ["#D84B3F", "#E8AE4E", "#F1E3C6", "#D84B3F"];

  /** Números "al azar" pero siempre iguales, para que la guirnalda no cambie al redimensionar */
  function seeded(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };

  /** Puntos cada `step` px a lo largo de la ola escalada a W×H, con su ángulo */
  function sample(W, H, step) {
    const sx = W / 1440, sy = H / 80, dense = [];
    for (let s = 0; s < 3; s++) {
      const P = CURVE.slice(s * 3, s * 3 + 4);
      for (let i = 0; i <= 160; i++) {
        const t = i / 160;
        dense.push([bez(P[0][0], P[1][0], P[2][0], P[3][0], t) * sx, bez(P[0][1], P[1][1], P[2][1], P[3][1], t) * sy]);
      }
    }
    const pts = [];
    let acc = 0, next = 0;
    for (let i = 1; i < dense.length; i++) {
      const [x0, y0] = dense[i - 1], [x1, y1] = dense[i];
      const d = Math.hypot(x1 - x0, y1 - y0);
      if (!d) continue;
      while (acc + d >= next) {
        const f = (next - acc) / d;
        pts.push({ x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, a: Math.atan2(y1 - y0, x1 - x0) });
        next += step;
      }
      acc += d;
    }
    return pts;
  }

  /** Punto de la ola más cercano a una x dada */
  const at = (pts, x) => pts.reduce((best, p) => (Math.abs(p.x - x) < Math.abs(best.x - x) ? p : best), pts[0]);

  function draw(svg, wave) {
    const W = svg.parentElement.clientWidth;
    const H = wave.getBoundingClientRect().height || 60;
    const k = W < 700 ? 0.78 : 1;                 // más chica en celular
    const rand = seeded(11);
    const r = (a, b) => a + (b - a) * rand();
    const drop = 4 * k;                            // cuelga apenas por debajo de la línea
    const pts = sample(W, H, 3.2 * k);
    const h = H + 90 * k;
    svg.setAttribute("viewBox", `0 0 ${W} ${h}`);
    svg.style.height = `${h}px`;

    // Agujas de pino: un trazo por color
    const byColor = GREENS.map(() => []);
    pts.forEach(p => {
      const nx = -Math.sin(p.a), ny = Math.cos(p.a);
      for (let i = 0; i < 7; i++) {
        const off = r(-10, 10) * k;
        const px = p.x + nx * off, py = p.y + drop + ny * off;
        const ang = p.a + (rand() < 0.5 ? -1 : 1) * r(0.35, 1.2) + (rand() < 0.5 ? 0 : Math.PI);
        const L = r(9, 16) * k;
        byColor[Math.floor(rand() * GREENS.length)].push(`M${px.toFixed(1)} ${py.toFixed(1)}l${(L * Math.cos(ang)).toFixed(1)} ${(L * Math.sin(ang)).toFixed(1)}`);
      }
    });
    const needles = byColor.map((d, i) => `<path d="${d.join("")}" stroke="${GREENS[i]}"/>`).join("");

    // Cable con lucecitas
    const wy = p => p.y + drop + 5 * k * Math.sin(p.x / 19);
    const wire = "M" + pts.filter((_, i) => i % 2 === 0).map(p => `${p.x.toFixed(1)} ${wy(p).toFixed(1)}`).join("L");
    let lights = "";
    for (let x = 18 * k, i = 0; x < W; x += 38 * k, i++) {
      const p = at(pts, x), y = wy(p), c = LIGHTS[i % LIGHTS.length];
      lights += `<g class="lt" style="animation-delay:-${r(0, 2.6).toFixed(2)}s"><circle cx="${p.x.toFixed(1)}" cy="${(y + 5 * k).toFixed(1)}" r="${9 * k}" fill="${c}" opacity=".3"/>` +
        `<ellipse cx="${p.x.toFixed(1)}" cy="${(y + 5 * k).toFixed(1)}" rx="${3.4 * k}" ry="${5 * k}" fill="${c}"/></g>` +
        `<rect x="${(p.x - 1.6 * k).toFixed(1)}" y="${(y - 0.5).toFixed(1)}" width="${3.2 * k}" height="${2.6 * k}" rx=".6" fill="#6B5A44"/>`;
    }

    // Bolitas y gotitas colgando
    let balls = "";
    for (let x = 60 * k, i = 0; x < W; x += r(62, 84) * k, i++) {
      const p = at(pts, x), y = p.y + drop + 7 * k, len = r(5, 12) * k, c = BALLS[i % BALLS.length];
      balls += `<g class="gp" data-x="${p.x.toFixed(0)}"><path d="M${p.x.toFixed(1)} ${y.toFixed(1)}v${len.toFixed(1)}" stroke="#8A7558" stroke-width=".8"/>` +
        `<rect x="${(p.x - 2 * k).toFixed(1)}" y="${(y + len).toFixed(1)}" width="${4 * k}" height="${2.6 * k}" rx=".6" fill="#C9A25E"/>`;
      if (i % 3 === 2) {
        balls += `<path d="M${p.x.toFixed(1)} ${(y + len + 2 * k).toFixed(1)}c${4 * k} ${4 * k} ${4.5 * k} ${12 * k} 0 ${17 * k}c${-4.5 * k} ${-5 * k} ${-4 * k} ${-13 * k} 0 ${-17 * k}Z" fill="#F1E3C6" stroke="#C9B48C" stroke-width=".8"/>`;
      } else {
        const rr = r(6.5, 8) * k, cy = y + len + rr + 2 * k;
        balls += `<circle cx="${p.x.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rr.toFixed(1)}" fill="${c}"/>` +
          `<circle cx="${(p.x - rr * 0.35).toFixed(1)}" cy="${(cy - rr * 0.4).toFixed(1)}" r="${(rr * 0.3).toFixed(1)}" fill="#fff" opacity=".45"/>`;
      }
      balls += `</g>`;
    }

    // Moños con un ramito de acebo donde se unen las curvas de la ola
    let bows = "";
    [480, 960].forEach(vx => {
      const p = at(pts, vx * W / 1440), y = p.y + drop;
      const bw = 74 * k, bh = bw * 0.62;
      bows += `<g class="gp gp--bow" data-x="${p.x.toFixed(0)}"><use href="#i-muerdago" width="${44 * k}" height="${45 * k}" transform="translate(${p.x.toFixed(1)} ${(y - 2 * k).toFixed(1)}) rotate(180) translate(${-22 * k} ${-40 * k})"/>` +
        `<use href="#i-mono" class="garland__bow" x="${(p.x - bw / 2).toFixed(1)}" y="${(y - bh * 0.5).toFixed(1)}" width="${bw}" height="${bh}"/></g>`;
    });

    const shown = svg.classList.contains("is-done");
    svg.dataset.w = W;
    svg.innerHTML =
      // Máscara con borde difuminado: la parte sólida crece y adelante va una franja que se desvanece
      `<defs><linearGradient id="garlandFade"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
      `<mask id="garlandMask" maskUnits="userSpaceOnUse" x="-40" y="-60" width="${W + 200}" height="${h + 120}">` +
      `<rect class="m1" x="-40" y="-60" width="${shown ? W + 80 : 0}" height="${h + 120}" fill="#fff"/>` +
      `<rect class="m2" x="${shown ? W + 40 : -40}" y="-60" width="${90 * k}" height="${h + 120}" fill="url(#garlandFade)"/></mask></defs>` +
      balls +
      `<g mask="url(#garlandMask)"><path d="${wire}" fill="none" stroke="#4A3B2C" stroke-width=".9" opacity=".7"/>` +
      `<g fill="none" stroke-width="${(4.2 * k).toFixed(1)}" stroke-linecap="round">${needles}</g>` + lights + `</g>` + bows;
    if (shown) svg.querySelectorAll(".gp").forEach(g => g.classList.add("on"));
  }

  /** Desenrolla la guirnalda: el recorte avanza por la ola y va soltando bolitas y moños */
  function unroll(svg, dur) {
    svg.classList.add("is-on");
    const t0 = performance.now();
    const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    function frame(now) {
      const W = Number(svg.dataset.w) || 0;
      const t = Math.min(1, (now - t0) / dur), x = ease(t) * (W + 140) - 40;
      const m1 = svg.querySelector("#garlandMask .m1"), m2 = svg.querySelector("#garlandMask .m2");
      if (m1) { m1.setAttribute("width", Math.max(0, x + 40).toFixed(1)); m2.setAttribute("x", x.toFixed(1)); }
      svg.querySelectorAll(".gp:not(.on)").forEach(g => { if (Number(g.dataset.x) < x - 6) g.classList.add("on"); });
      if (t < 1) requestAnimationFrame(frame);
      else { svg.classList.add("is-done"); svg.querySelectorAll(".gp").forEach(g => g.classList.add("on")); }
    }
    requestAnimationFrame(frame);
  }

  function init() {
    const footer = document.querySelector(".footer");
    const wave = footer && footer.querySelector(".wave--footer");
    if (!wave) return;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "garland");
    svg.setAttribute("aria-hidden", "true");
    wave.after(svg);

    let lastW = 0, timer = 0;
    const redraw = () => { const w = footer.clientWidth; if (w !== lastW) { lastW = w; draw(svg, wave); } };
    redraw();
    window.addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(redraw, 150); });

    // Se cuelga cuando la ola del pie ya se asentó (waves.js la anima al entrar en pantalla)
    if (!("IntersectionObserver" in window)) { unroll(svg, 2800); return; }
    const io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      io.disconnect();
      setTimeout(() => unroll(svg, 2800), 1400);
    }, { threshold: 0.6 });
    io.observe(wave);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
