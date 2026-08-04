// Tipos de UI compartidos por el feed de comensal. Los datos vienen de Supabase
// (ver src/lib/queries.ts) — este archivo solo define formas y constantes de presentación.

export type PromoBadge = "activa" | "premium" | "cierre";

export interface Promo {
  id: string;
  establecimientoId: string;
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

export function formatCOP(n: number) {
  return "$" + n.toLocaleString("es-CO");
}
