export const AFINIDAD_RECOMENDADOS = [
  {
    emoji: "🥘",
    nombre: "Sazón Chapineruno",
    tipo: "Dark kitchen · 8 min",
    match: 98,
    matchAlto: true,
    razon: "🔥 Promo activa · Cocina criolla casera similar a tu favorita. Precio en tu rango habitual.",
    precio: "$16.000",
  },
  {
    emoji: "🍗",
    nombre: "El Rincón Paisa",
    tipo: "Restaurante · 5 min",
    match: 94,
    matchAlto: true,
    razon: "⭐ 4.9 · Criolla típica. Hora valle en 30 min que encaja con tu horario habitual.",
    precio: "$15.000",
  },
  {
    emoji: "🥢",
    nombre: "Wok & Roll",
    tipo: "Restaurante · 6 min",
    match: 81,
    matchAlto: false,
    razon: "Oriental — cocina que compraste 3 veces el mes pasado. Happy hour activo.",
    precio: "$19.000",
  },
  {
    emoji: "🌱",
    nombre: "Verde Chapinero",
    tipo: "Restaurante · 14 min · Cerrado",
    match: 76,
    matchAlto: false,
    razon: "Abre mañana 8am. Vegetariana — perfil similar a lugares que calificaste 5 ⭐.",
    precio: "$14.400",
    atenuado: true,
  },
];

export const HISTORIAL = [
  {
    mes: "Mayo 2025",
    compras: [
      { emoji: "🍲", nombre: "Almuerzo ejecutivo", lugar: "La Cocina de Doña Rosa", tags: ["En sitio", "🔥 Promo"], precio: "$18.000", ahorro: "Ahorré $4.000", fecha: "Hoy 1:36pm", estrellas: 5 },
      { emoji: "🥘", nombre: "Menú del día", lugar: "Sazón Chapineruno", tags: ["En sitio", "Hora valle"], precio: "$16.000", ahorro: "Ahorré $3.500", fecha: "Ayer", estrellas: 4 },
      { emoji: "🥢", nombre: "Happy hour wok", lugar: "Wok & Roll", tags: ["Para llevar", "Happy hour"], precio: "$19.800", ahorro: "Ahorré $6.000", fecha: "Hace 3 días", estrellas: 5 },
      { emoji: "🍗", nombre: "Pollo asado + papa", lugar: "El Rincón Paisa", tags: ["En sitio", "💎 Premium"], precio: "$15.000", ahorro: "Ahorré $4.500", fecha: "Hace 5 días", estrellas: 5 },
    ],
  },
  {
    mes: "Abril 2025",
    compras: [
      { emoji: "🍲", nombre: "Bandeja paisa", lugar: "La Cocina de Doña Rosa", tags: ["En sitio", "🔥 Promo"], precio: "$18.000", ahorro: "Ahorré $4.000", fecha: "30 Abr", estrellas: 5 },
    ],
  },
];

export const FAVORITOS = [
  { emoji: "🍲", nombre: "La Cocina de Doña Rosa", tipo: "Cocina en casa", distMin: 3, rating: 4.8, abierto: true, promo: "🔥 Promo activa" },
  { emoji: "🍗", nombre: "El Rincón Paisa", tipo: "Restaurante", distMin: 5, rating: 4.9, abierto: true, promo: "💎 Promo Premium" },
  { emoji: "🥢", nombre: "Wok & Roll", tipo: "Restaurante", distMin: 6, rating: 4.7, abierto: true, promo: "🍹 Happy hour" },
  { emoji: "🌱", nombre: "Verde Chapinero", tipo: "Restaurante", distMin: 14, rating: 4.6, abierto: false, nota: "Abre mañana 8am" },
  { emoji: "🥐", nombre: "Pan de Cada Día", tipo: "Panadería", distMin: 8, rating: 4.5, abierto: true, nota: "Sin promo hoy" },
  { emoji: "🥘", nombre: "Sazón Chapineruno", tipo: "Dark kitchen", distMin: 8, rating: 4.8, abierto: true, promo: "🔥 Promo activa" },
];
