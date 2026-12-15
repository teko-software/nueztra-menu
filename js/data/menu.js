/**
 * Datos del menú de Nueztra Pastelería Artesanal (Oberá).
 * Fuente: Instagram @nueztra.pasteleria (destacadas "DESAYUNOS" y "Tortas", posts nov–dic 2026) y Google Maps.
 * DEMO: los precios se leyeron de imágenes y hay que confirmarlos con el local (ver ../../menu-nueztra.md).
 * Para actualizar precios, editar solo este archivo.
 *
 * Formato de cada ítem: [nombre, precio, descripción?, foto?, etiqueta?]
 *   - precio: número entero en pesos
 *            o una lista de tamaños [["Minicake · 6 porciones", 21500], ["Mediano · 12 porciones", 40000]]
 *            o null = "Consultá precio" (se pide por WhatsApp, no entra al carrito)
 */
(function (CB) {
  "use strict";

  CB.data = {
  brand: "Nueztra",
  whatsapp: "5493755260041",          // Pedidos (bio de Instagram y Google Maps)
  whatsappEventos: "5493755300801",   // Nueztra Eventos (bio de Instagram)
  instagram: "https://www.instagram.com/nueztra.pasteleria/",
  maps: "https://www.google.com/maps/place/Nueztra+Pasteler%C3%ADa+Artesanal/@-27.4843674,-55.1223121,17z/data=!4m6!3m5!1s0x94f8f5e3c90f738b:0x4c90019b6ac2d00!8m2!3d-27.4843674!4d-55.1223121!16s%2Fg%2F11nngckyp8",
  address: "Gobernador Barreyro 924, Oberá, Misiones",
  // Horarios de Google Maps. Turnos [hDesde, mDesde, hHasta, mHasta]; clave = día (0 domingo … 6 sábado)
  hours: {
    default: [[8, 0, 12, 30], [16, 30, 21, 30]],   // lunes a sábado
    0: [[11, 0, 13, 0], [16, 30, 21, 30]]          // domingo
  },
  openDays: [0, 1, 2, 3, 4, 5, 6],                 // "Atendemos todos los días"
  cashDiscount: 0,                                  // no publican un descuento general en efectivo

  categories: [
    { id: "tortas", name: "Tortas", tagline: "Minicake a precio fijo · desde 1,5 kg, por kilo",
      items: [
        ["Chajá", 25000, "Bizcochuelo de vainilla, dulce de leche con merenguitos, chantilly y duraznos. Por kilo (desde 1,5 kg): $23.000."],
        ["Chajá con frutos rojos o frutilla", 27000, "La Chajá de siempre con frutos rojos o frutillas. Por kilo (desde 1,5 kg): $25.000."],
        ["Diplomata", 25000, "Bizcochuelo de vainilla, dulce de leche y diplomata con duraznos. Por kilo (desde 1,5 kg): $23.000."],
        ["Diplomata con frutos rojos o frutillas", 27000, "Por kilo (desde 1,5 kg): $25.000."],
        ["Frutos del bosque", 30000, "Bizcochuelo de vainilla, chocolate blanco con crocante y cheesecream con frutos rojos. Por kilo (desde 1,5 kg): $28.000."],
        ["Hawai", 27000, "Bizcochuelo de vainilla, mousse de limón, mousse de coco con ananá. Por kilo (desde 1,5 kg): $25.000."],
        ["Cookies", 30000, "Bizcochuelo de chocolate, chocolate bariloche y crema cookies (cheesecream, dulce de leche y oreos). Por kilo (desde 1,5 kg): $27.000."],
        ["Milhojas", 25000, "Capas crocantes de milhojas y dulce de leche, con capa de chocolate. Por kilo (desde 1,5 kg): $23.000."],
        ["Rogel", 25000, "Capas de hojaldre, dulce de leche y merengue italiano. Por kilo (desde 1,5 kg): $23.000."],
        ["Chocotorta", 30000, "Galletitas chocolinas, dulce de leche con queso crema. Por kilo (desde 1,5 kg): $28.000."],
        ["Balcarce", 30000, "Bizcochuelo de vainilla, dulce de leche, batata, garrapiñada de nuez y coco. Por kilo (desde 1,5 kg): $28.000."],
        ["Red Velvet", 25000, "Bizcochuelo red velvet y cheesecream. Por kilo (desde 1,5 kg): $23.000."],
        ["Matilda", 30000, "Bizcochuelo de chocolate y chocolate bariloche. Por kilo (desde 1,5 kg): $28.000."],
        ["Moka", 28000, "Bizcochuelo de vainilla, dulce de leche y crema moka con maní, con agregado de chocolate. Por kilo (desde 1,5 kg): $26.000."],
        ["Selva Negra", 32000, "Bizcochuelo de chocolate, chantilly y cerezas. Por kilo (desde 1,5 kg): $30.000."]
      ]},
    { id: "postres", name: "Postres", tagline: "Minicake de 6 porciones o mediano de 12",
      items: [
        ["Cheesecake", [["Minicake · 6 porciones", 22500], ["Mediano · 12 porciones", 45000]], "Estilo New York, con base crocante y crema de queso. Opcional: jalea de frutos rojos o maracuyá."],
        ["Pavlova", [["Minicake · 6 porciones", 21500], ["Mediano · 12 porciones", 40000]], "Merengue, crema diplomata, dulce de leche y frutas de estación."],
        ["Key Lime Pie", [["Minicake · 6 porciones", 21500], ["Mediano · 12 porciones", 40000]], "Masa crocante, curd de lima y crema chantilly."],
        ["Tiramisú", [["Minicake · 6 porciones", 21500], ["Mediano · 12 porciones", 40000]], "Capas de galletitas de vainilla caseras sumergidas en café y crema de tiramisú."],
        ["Brownie", [["Mediano · 8 porciones", 22500], ["Mediano · 12 porciones", 45000]], "Brownie de chocolate con nueces picadas. Opcional: crema chantilly o merengue italiano. Ya incluye frutas u oreos."]
      ]},
    { id: "budines", name: "Budines", tagline: "Para el mate, el café o para regalar",
      items: [
        ["Budín de limón y frutos rojos", 9800, "", "budin-limon-y-frutos-rojos.jpg"],
        ["Budín de naranja clásico", 5500, ""],
        ["Budín de limón", 5500, ""],
        ["Carrot cake", 6500, ""],
        ["Budín marmolado", 5500, "Vainilla y chocolate."],
        ["Budín de chocolate", 9800, "Con chips y frutos secos."],
        ["Budín inglés", 9800, ""]
      ]},
    { id: "navidad", name: "Navidad", tagline: "La tradición italiana, con el sello de Nueztra",
      items: [
        ["Torta Panettone Gran Natale", 30000, "1 kg. Capas de panettone de vainilla, chantilly casera con praliné de frutos secos y una corona de merengue almendrado con un toque cítrico. En efectivo: $27.000.", "torta-panettone-gran-natale.jpg", "Navidad"],
        ["Panettone Cioccolato", 15000, "500 g. Chocolate semiamargo con frutos secos y pasas, con baño de chocolate Cofler. En efectivo: $13.500.", "panettone-cioccolato.jpg", "Navidad"],
        ["Kit Arbolito de Navidad", 30000, "Para armar y decorar en familia. Es fácil de armar, ideal para los más chiquitos. Incluye toppings y todo lo necesario.", "kit-arbolito-de-navidad.jpg", "Kit"],
        ["Kit Casita de jengibre", 38900, "Para armar y decorar en familia. Un poquito más complicado: los chicos van a necesitar la ayuda de un adulto. Incluye toppings y todo lo necesario.", "kit-casita-de-jengibre.jpg", "Kit"]
      ]},
    { id: "vitrina", name: "De la vitrina", tagline: "Lo que sale del mostrador. Lo que dice Consultá, se pide por WhatsApp",
      items: [
        ["Tarta de frutas frescas", 7000, "Precio por porción. Masa quebrada, chantilly y frutas mixtas o frutillas.", "tarta-de-frutas-frescas.jpg"],
        ["Tostón del Monte", 6500, "Pan de campo, mamón especiado, queso azul, jamón crudo, rúcula, nueces e hilo de miel.", "toston-del-monte.jpg", "Carta de verano"],
        ["Ciabatta de pollo cremoso", null, "Pollo cremoso, rúcula y salsita de miel y mostaza.", "ciabatta-de-pollo-cremoso.jpg"],
        ["Limón & uva", 6500, "Bebida fresca de limón y uva.", "limon-y-uva.jpg"],
        ["Petit four", null, "Mini brownies con merengue tostado y chocolate en rama, y con chantilly y frutillas.", "petit-four-mini-brownies.jpg"],
        ["Shots dulces", null, "Postrecitos en vasito, ideales para eventos.", "shots-dulces.jpg"]
      ]}
  ],

  // Desayunos: [nombre, precio, incluye[], foto]
  combos: [
    ["Desayuno Clásico", 20000, ["2 medialunas simples", "150 g de chipitas", "1 alfajor de maicena", "1 botella de jugo de naranja natural", "1 café con o sin leche"], "desayuno-clasico.jpg"],
    ["Desayuno Brunch Dulce y Salado", 30000, ["1 sándwich bagel con panceta, tomate, rúcula, huevo y salsita roquefort", "1 porción de torta a elección: Red Velvet, Matilda, Moka o Frutos del bosque", "1 botella de jugo de naranja natural", "1 cold brew"], "desayuno-brunch-dulce-y-salado.jpg"],
    ["Desayuno Fit y Energía", 30000, ["1 avocado con queso crema, huevo, palta y semillas", "1 ensalada de frutas", "1 tarta crumble de frutos rojos", "1 té frío", "1 café con o sin leche"], "desayuno-fit-y-energia.jpg"],
    ["Desayuno Box Completo", 40000, ["½ sándwich de miga tostado", "150 g de chipas", "1 medialuna de jamón y queso, tomate y rúcula", "1 medialuna con dulce de leche", "1 porción de pasta frola", "1 porción de torta del día: Matilda, Moka o Frutos del bosque", "1 alfajor de chocolate", "1 botella de jugo de naranja exprimido", "1 café con leche o café solo", "Opcional: flores naturales o bombones +$8.000"], "desayuno-box-completo.jpg"]
  ],

  // Destacados del carrusel (por nombre exacto)
  featured: ["Torta Panettone Gran Natale", "Panettone Cioccolato", "Kit Arbolito de Navidad", "Tarta de frutas frescas", "Budín de limón y frutos rojos", "Tostón del Monte", "Petit four", "Ciabatta de pollo cremoso"],

  // Galería de Instagram
  gallery: ["torta-de-15.jpg", "torta-frutillita.jpg", "bocaditos-mesa-dulce.jpg", "torta-happy-birthday.jpg", "shots-dulces.jpg", "kit-arbolito-de-navidad.jpg", "casita-de-jengibre.jpg", "toston-del-monte.jpg"]
  };
})(window.CoffeeBreak = window.CoffeeBreak || {});
