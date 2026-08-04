// Datos de ejemplo portados del mockup recuperado (app_recuperada/03_comensal/hungry_comensal_home_feed_v2.html).
// Reemplazar por datos reales de Supabase cuando el schema esté listo.

export type PromoBadge = "activa" | "premium" | "cierre";

export interface Promo {
  id: string;
  emoji: string;
  nombre: string;
  lugar: string;
  bg: string;
  orig: number;
  hungry: number;
  pct: number;
  tiempo: string;
  badge: PromoBadge;
}

export interface Establecimiento {
  id: string;
  emoji: string;
  nombre: string;
  tipo: string;
  tags: string[];
  distMin?: number;
  rating?: number;
  abierto: boolean;
}

export const CHIPS = [
  "🔥 Promos activas",
  "⏰ Hora valle",
  "🍽️ Almuerzo",
  "☕ Onces",
  "💎 Premium",
  "⭐ Mejor calificados",
  "🏠 Cocina casera",
  "🌿 Vegetariano",
];

export const PROMOS: Promo[] = [
  {
    id: "promo-1",
    emoji: "🍲",
    nombre: "Almuerzo ejecutivo",
    lugar: "La Cocina de Doña Rosa",
    bg: "#FFF8F0",
    orig: 22000,
    hungry: 18000,
    pct: 18,
    tiempo: "Vence en 1h 24min",
    badge: "activa",
  },
  {
    id: "promo-2",
    emoji: "🥢",
    nombre: "Happy hour wok",
    lugar: "Wok & Roll",
    bg: "#F0F9FF",
    orig: 25000,
    hungry: 19000,
    pct: 24,
    tiempo: "Inicia en 28min",
    badge: "activa",
  },
  {
    id: "promo-3",
    emoji: "🍕",
    nombre: "2x1 pizza margarita",
    lugar: "Pizzería Nápoles",
    bg: "#FFF0F0",
    orig: 18000,
    hungry: 9000,
    pct: 50,
    tiempo: "Solo Premium",
    badge: "premium",
  },
  {
    id: "promo-4",
    emoji: "🥘",
    nombre: "Promo de cierre",
    lugar: "Sazón Chapineruno",
    bg: "#F0FDF4",
    orig: 20000,
    hungry: 10000,
    pct: 50,
    tiempo: "Vence en 45min",
    badge: "cierre",
  },
];

export const ESTABLECIMIENTOS: Establecimiento[] = [
  {
    id: "est-1",
    emoji: "🍲",
    nombre: "La Cocina de Doña Rosa",
    tipo: "Cocina en casa · Calle 67",
    tags: ["Criolla", "🔥 Promo activa"],
    distMin: 3,
    rating: 4.8,
    abierto: true,
  },
  {
    id: "est-2",
    emoji: "🥢",
    nombre: "Wok & Roll",
    tipo: "Restaurante · Carrera 7",
    tags: ["Oriental", "Happy hour"],
    distMin: 6,
    rating: 4.7,
    abierto: true,
  },
  {
    id: "est-3",
    emoji: "🥐",
    nombre: "Pan de Cada Día",
    tipo: "Panadería · Park Way",
    tags: ["Panadería", "Desayunos"],
    distMin: 8,
    rating: 4.5,
    abierto: true,
  },
  {
    id: "est-4",
    emoji: "🍗",
    nombre: "El Rincón Paisa",
    tipo: "Restaurante · Carrera 13",
    tags: ["Criolla", "💎 Solo Premium"],
    distMin: 11,
    rating: 4.9,
    abierto: true,
  },
  {
    id: "est-5",
    emoji: "🌱",
    nombre: "Verde Chapinero",
    tipo: "Restaurante · Calle 63",
    tags: ["Vegetariana", "Vegana"],
    distMin: 14,
    rating: 4.6,
    abierto: false,
  },
  {
    id: "est-6",
    emoji: "☕",
    nombre: "Café Lourdes",
    tipo: "Cafetería · Calle 63",
    tags: ["Cafetería", "Desayunos"],
    distMin: 5,
    rating: 3.8,
    abierto: true,
  },
];

export function formatCOP(n: number) {
  return "$" + n.toLocaleString("es-CO");
}
