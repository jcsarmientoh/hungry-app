import { createClient } from "@/lib/supabase/server";
import type { Establecimiento, Promo, PromoBadge } from "@/lib/mock-data";

const PROMO_BG: Record<string, string> = {
  happy_hour: "#F0F9FF",
  hora_valle: "#FFF8F0",
  anti_desperdicio: "#F0FDF4",
  "2x1": "#FFF0F0",
  onces: "#FFFBEB",
  libre: "#FFF8F0",
};

const PROMO_TIEMPO: Record<string, string> = {
  anti_desperdicio: "Oferta por tiempo limitado",
  happy_hour: "Activa ahora",
  hora_valle: "Activa ahora",
};

function badgeFor(tipo: string, soloPremium: boolean): PromoBadge {
  if (soloPremium) return "premium";
  if (tipo === "anti_desperdicio") return "cierre";
  return "activa";
}

export async function getPromosActivas(): Promise<Promo[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("promos")
    .select("id, tipo, nombre, precio_original, precio_hungry, solo_premium, establecimientos(nombre, emoji)")
    .eq("activa", true)
    .order("created_at", { ascending: false })
    .limit(8);

  if (error || !data) {
    console.error("getPromosActivas:", error);
    return [];
  }

  return data.map((p) => {
    const pct = Math.round(((p.precio_original - p.precio_hungry) / p.precio_original) * 100);
    return {
      id: p.id,
      emoji: p.establecimientos?.emoji ?? "🍽️",
      nombre: p.nombre,
      lugar: p.establecimientos?.nombre ?? "",
      bg: PROMO_BG[p.tipo] ?? "#FFF8F0",
      orig: p.precio_original,
      hungry: p.precio_hungry,
      pct,
      tiempo: PROMO_TIEMPO[p.tipo] ?? "Promo activa ahora",
      badge: badgeFor(p.tipo, p.solo_premium),
    };
  });
}

export async function getEstablecimientosCercanos(): Promise<Establecimiento[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("establecimientos")
    .select("id, nombre, tipo, direccion, emoji, wifi, para_llevar, activo")
    .eq("activo", true)
    .order("created_at", { ascending: true })
    .limit(10);

  if (error || !data) {
    console.error("getEstablecimientosCercanos:", error);
    return [];
  }

  return data.map((e) => {
    const tags: string[] = [];
    if (e.wifi) tags.push("WiFi");
    if (e.para_llevar) tags.push("Para llevar");
    const tipoLabel = TIPO_LABEL[e.tipo] ?? e.tipo;
    return {
      id: e.id,
      emoji: e.emoji ?? "🍽️",
      nombre: e.nombre,
      tipo: e.direccion ? `${tipoLabel} · ${e.direccion}` : tipoLabel,
      tags,
      abierto: true,
    };
  });
}

const TIPO_LABEL: Record<string, string> = {
  restaurante: "Restaurante",
  cafeteria_panaderia: "Cafetería / Panadería",
  cocina_oculta: "Cocina en casa",
  food_truck: "Food truck",
  plaza_mercado: "Plaza de mercado",
  cigarreria: "Cigarrería",
  heladeria_juguera: "Heladería / Juguería",
};
