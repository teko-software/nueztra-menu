/**
 * Helpers de DOM y diálogos accesibles (modal y panel del pedido).
 */
(function (CB) {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

  /** Regiones de la página que se vuelven inertes mientras hay un diálogo abierto */
  const backgroundRegions = () => $$("body > header, body > main, body > footer, body > .cartbar, body > .to-top");

  const openStack = [];

  /**
   * Crea un diálogo accesible: atrapa el foco, cierra con Escape y devuelve el foco al cerrar.
   * @param {HTMLElement} root  Contenedor con clase .open para mostrarlo
   * @param {{onOpen?:Function, onClose?:Function, initialFocus?:() => HTMLElement}} hooks
   */
  function createDialog(root, hooks = {}) {
    let lastFocused = null;

    function trap(e) {
      if (e.key === "Escape") { e.preventDefault(); dialog.close(); return; }
      if (e.key !== "Tab") return;
      const items = $$(FOCUSABLE, root).filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    const dialog = {
      get isOpen() { return root.classList.contains("open"); },
      open() {
        if (dialog.isOpen) return;
        lastFocused = document.activeElement;
        root.classList.add("open");
        root.setAttribute("aria-hidden", "false");
        openStack.push(dialog);
        document.body.classList.add("lock");
        backgroundRegions().forEach(el => { el.inert = true; });
        root.addEventListener("keydown", trap);
        hooks.onOpen && hooks.onOpen();
        const target = (hooks.initialFocus && hooks.initialFocus()) || $(FOCUSABLE, root);
        setTimeout(() => target && target.focus({ preventScroll: true }), 80);
      },
      close() {
        if (!dialog.isOpen) return;
        root.classList.remove("open");
        root.setAttribute("aria-hidden", "true");
        root.removeEventListener("keydown", trap);
        openStack.splice(openStack.indexOf(dialog), 1);
        if (!openStack.length) {
          document.body.classList.remove("lock");
          backgroundRegions().forEach(el => { el.inert = false; });
        }
        hooks.onClose && hooks.onClose();
        if (lastFocused && document.contains(lastFocused)) lastFocused.focus({ preventScroll: true });
      }
    };
    return dialog;
  }

  CB.dom = Object.freeze({ $, $$, createDialog, prefersReducedMotion, isFinePointer });
})(window.CoffeeBreak = window.CoffeeBreak || {});
