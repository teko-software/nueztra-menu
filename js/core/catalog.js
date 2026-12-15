/**
 * Catálogo: transforma los datos crudos del menú en productos normalizados
 * con id único, y valida que cada ítem tenga nombre y precio correctos.
 */
(function (CB) {
  "use strict";
  const { slug } = CB.utils;

  /**
   * @typedef {Object} Product
   * @property {string} id
   * @property {string} name
   * @property {number} price  Precio en pesos (entero)
   * @property {string} desc
   * @property {string} img    Nombre de archivo dentro de /img ("" si no hay foto)
   * @property {string} tag
   * @property {string} category
   * @property {string} categoryId
   */

  /** price null = "Consultá precio": se muestra, pero se pide por WhatsApp y no entra al carrito */
  function isValidItem(name, price) {
    return typeof name === "string" && name.trim() !== "" && (price === null || (Number.isInteger(price) && price > 0));
  }

  /**
   * @param {object} data CB.data
   * @returns {{products: Map<string, Product>, categories: Array, combos: Product[], sorpresa: Product[], errors: string[]}}
   */
  function buildCatalog(data) {
    const products = new Map();
    const errors = [];

    function add(product) {
      if (!isValidItem(product.name, product.price)) {
        errors.push(`Ítem inválido en "${product.category}": ${JSON.stringify(product.name)} (${product.price})`);
        return null;
      }
      if (products.has(product.id)) {
        errors.push(`Ítem duplicado: ${product.id}`);
        return null;
      }
      products.set(product.id, product);
      return product;
    }

    const categories = (data.categories || []).map((cat, index) => ({
      id: cat.id,
      index,
      name: cat.name,
      tagline: cat.tagline || "",
      products: cat.items.map(([name, price, desc = "", img = "", tag = ""]) => {
        const base = { name, desc, img, tag, category: cat.name, categoryId: cat.id };
        if (!Array.isArray(price)) return add({ ...base, id: slug(`${cat.id}-${name}`), price, consult: price === null });
        // Varios tamaños: un producto por tamaño (cada uno va al carrito con su precio).
        // En la carta se muestra uno solo, con "desde" y selector de tamaño en la ficha.
        const variants = price.map(([label, amount]) => add({
          ...base, id: slug(`${cat.id}-${name}-${label}`), name: `${name} · ${label}`, baseName: name, size: label, price: amount
        })).filter(Boolean);
        variants.forEach(v => { v.variants = variants; });
        return variants[0] || null;
      }).filter(Boolean)
    }));

    const combos = (data.combos || []).map(([name, price, includes, img]) => add({
      id: slug(`combo-${name}`), name, price, desc: includes.join(" + "), includes, img, tag: "",
      category: "Combos", categoryId: "combos"
    })).filter(Boolean);

    const sorpresa = (data.sorpresa || []).map(([name, price, desc]) => add({
      id: slug(`sorpresa-${name}`), name, price,
      desc: desc || "Viene en el vaso Sorpresa Break con un regalito adentro.",
      img: "sorpresa-break.jpg", tag: "", category: "Sorpresa Break", categoryId: "sorpresa"
    })).filter(Boolean);

    return { products, categories, combos, sorpresa, errors };
  }

  /** Busca un producto por su nombre visible */
  function findByName(products, name) {
    for (const p of products.values()) if (p.name === name || p.baseName === name) return p;
    return null;
  }

  CB.catalog = Object.freeze({ buildCatalog, findByName });
})(window.CoffeeBreak = window.CoffeeBreak || {});
