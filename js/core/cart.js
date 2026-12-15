/**
 * Carrito: estado del pedido, cálculo de totales y persistencia opcional.
 * No toca el DOM: la interfaz se suscribe a los cambios con cart.subscribe().
 */
(function (CB) {
  "use strict";
  const { clamp } = CB.utils;

  const MAX_QTY = 20;

  /** Precio en efectivo: aplica el descuento y redondea a la decena más cercana */
  function cashTotal(amount, cashDiscount) {
    return Math.round((amount * (1 - cashDiscount)) / 10) * 10;
  }

  /**
   * Calcula subtotal, descuento y total.
   * @param {Array<{id:string, qty:number}>} lines
   * @param {Map<string, {price:number}>} products
   * @param {{payCash:boolean, cashDiscount:number}} options
   */
  function computeTotals(lines, products, { payCash = true, cashDiscount = 0 } = {}) {
    const subtotal = lines.reduce((sum, l) => {
      const p = products.get(l.id);
      return p ? sum + p.price * l.qty : sum;
    }, 0);
    // Los precios de lista están pensados para que el precio en efectivo sea redondo
    // (ej.: $4.223 → $3.800, $6.111 → $5.500). Por eso el total en efectivo se
    // redondea a la decena más cercana.
    const total = payCash ? cashTotal(subtotal, cashDiscount) : subtotal;
    const count = lines.reduce((sum, l) => sum + l.qty, 0);
    return { subtotal, discount: subtotal - total, total, count };
  }

  /** Almacenamiento seguro: si el navegador bloquea localStorage, el carrito sigue funcionando en memoria */
  function safeStorage(storage) {
    return {
      read(key) {
        try { return JSON.parse(storage.getItem(key) || "null"); } catch (e) { return null; }
      },
      write(key, value) {
        try { storage.setItem(key, JSON.stringify(value)); } catch (e) { /* sin persistencia */ }
      }
    };
  }

  /**
   * @param {{products: Map, storage?: Storage, storageKey?: string}} options
   */
  function createCart({ products, storage = null, storageKey = "nueztra-cart-v1" }) {
    const store = storage ? safeStorage(storage) : null;
    const listeners = new Set();

    const saved = store ? store.read(storageKey) : null;
    let lines = Array.isArray(saved)
      ? saved.filter(l => l && products.has(l.id) && products.get(l.id).price !== null && Number.isInteger(l.qty) && l.qty > 0)
          .map(l => ({ id: l.id, qty: clamp(l.qty, 1, MAX_QTY), note: typeof l.note === "string" ? l.note : "" }))
      : [];

    function commit(change) {
      if (store) store.write(storageKey, lines);
      listeners.forEach(fn => fn(api, change));
    }

    const api = {
      get lines() { return lines.map(l => ({ ...l })); },

      add(id, qty = 1, note = "") {
        if (!products.has(id) || products.get(id).price === null) throw new Error(`Producto inexistente o sin precio: ${id}`);
        const cleanNote = String(note).trim().slice(0, 80);
        const existing = lines.find(l => l.id === id && l.note === cleanNote);
        if (existing) existing.qty = clamp(existing.qty + qty, 1, MAX_QTY);
        else lines.push({ id, qty: clamp(qty, 1, MAX_QTY), note: cleanNote });
        commit({ type: "add", id });
      },

      setQty(index, qty) {
        if (!lines[index]) return;
        if (qty <= 0) lines.splice(index, 1);
        else lines[index].qty = clamp(qty, 1, MAX_QTY);
        commit({ type: "update", index });
      },

      remove(index) { api.setQty(index, 0); },

      clear() { lines = []; commit({ type: "clear" }); },

      totals(options) { return computeTotals(lines, products, options); },

      subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
    };
    return api;
  }

  CB.cart = Object.freeze({ createCart, computeTotals, cashTotal, MAX_QTY });
})(window.CoffeeBreak = window.CoffeeBreak || {});
