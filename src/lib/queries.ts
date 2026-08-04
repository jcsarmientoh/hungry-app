import { createClient } from "@/lib/supabase/server";
import type { Establecimiento, Promo, PromoBadge } from "@/lib/mock-data";
import { TIPO_LABEL } from "@/lib/labels";

export { TIPO_LABEL };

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
    .select("id, establecimiento_id, tipo, nombre, precio_original, precio_hungry, solo_premium, establecimientos(nombre, emoji)")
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
      establecimientoId: p.establecimiento_id,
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

export interface EstablecimientoDetalle {
  id: string;
  nombre: string;
  tipo: string;
  tiposCocina: string[];
  descripcion: string | null;
  direccion: string | null;
  emoji: string;
  wifi: boolean;
  parqueadero: boolean;
  domicilio: boolean;
  paraLlevar: boolean;
  enSitio: boolean;
  capacidad: number | null;
  idiomas: string[];
  promos: {
    id: string;
    tipo: string;
    nombre: string;
    precioOriginal: number;
    precioHungry: number;
    modalidad: string;
    valorEmpaque: number;
    soloPremium: boolean;
  }[];
  platosPorCategoria: { categoria: string; platos: { id: string; nombre: string; descripcion: string | null; precio: number; precioOriginal: number | null; emoji: string }[] }[];
  evaluaciones: { id: string; estrellas: number; comentario: string | null; tags: string[]; createdAt: string; respuestaAnfitrion: string | null }[];
  ratingPromedio: number | null;
  totalEvaluaciones: number;
}

export async function getEstablecimientoDetalle(id: string): Promise<EstablecimientoDetalle | null> {
  const supabase = await createClient();

  const [{ data: est, error: estError }, { data: promos }, { data: platos }, { data: evaluaciones }] = await Promise.all([
    supabase
      .from("establecimientos")
      .select("id, nombre, tipo, tipos_cocina, descripcion, direccion, emoji, wifi, parqueadero, domicilio, para_llevar, en_sitio, capacidad, idiomas")
      .eq("id", id)
      .eq("activo", true)
      .single(),
    supabase
      .from("promos")
      .select("id, tipo, nombre, precio_original, precio_hungry, modalidad, valor_empaque, solo_premium")
      .eq("establecimiento_id", id)
      .eq("activa", true),
    supabase.from("platos").select("id, categoria, nombre, descripcion, precio, precio_original, emoji").eq("establecimiento_id", id).eq("disponible", true),
    supabase
      .from("evaluaciones")
      .select("id, estrellas, comentario, tags, created_at, respuesta_anfitrion")
      .eq("establecimiento_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (estError || !est) {
    console.error("getEstablecimientoDetalle:", estError);
    return null;
  }

  const categorias = new Map<string, EstablecimientoDetalle["platosPorCategoria"][number]["platos"]>();
  for (const p of platos ?? []) {
    const list = categorias.get(p.categoria) ?? [];
    list.push({ id: p.id, nombre: p.nombre, descripcion: p.descripcion, precio: p.precio, precioOriginal: p.precio_original, emoji: p.emoji ?? "🍽️" });
    categorias.set(p.categoria, list);
  }

  const evals = evaluaciones ?? [];
  const ratingPromedio = evals.length ? evals.reduce((sum, e) => sum + e.estrellas, 0) / evals.length : null;

  return {
    id: est.id,
    nombre: est.nombre,
    tipo: TIPO_LABEL[est.tipo] ?? est.tipo,
    tiposCocina: est.tipos_cocina ?? [],
    descripcion: est.descripcion,
    direccion: est.direccion,
    emoji: est.emoji ?? "🍽️",
    wifi: est.wifi,
    parqueadero: est.parqueadero,
    domicilio: est.domicilio,
    paraLlevar: est.para_llevar,
    enSitio: est.en_sitio,
    capacidad: est.capacidad,
    idiomas: est.idiomas ?? [],
    promos: (promos ?? []).map((p) => ({
      id: p.id,
      tipo: p.tipo,
      nombre: p.nombre,
      precioOriginal: p.precio_original,
      precioHungry: p.precio_hungry,
      modalidad: p.modalidad,
      valorEmpaque: p.valor_empaque,
      soloPremium: p.solo_premium,
    })),
    platosPorCategoria: Array.from(categorias.entries()).map(([categoria, platos]) => ({ categoria, platos })),
    evaluaciones: evals.map((e) => ({
      id: e.id,
      estrellas: e.estrellas,
      comentario: e.comentario,
      tags: e.tags,
      createdAt: e.created_at,
      respuestaAnfitrion: e.respuesta_anfitrion,
    })),
    ratingPromedio,
    totalEvaluaciones: evals.length,
  };
}

export interface FavoritoRow {
  establecimientoId: string;
  nombre: string;
  tipo: string;
  emoji: string;
}

export async function getFavoritos(userId: string): Promise<FavoritoRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("favoritos")
    .select("establecimiento_id, establecimientos(nombre, tipo, emoji)")
    .eq("comensal_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("getFavoritos:", error);
    return [];
  }

  return data
    .filter((f) => f.establecimientos)
    .map((f) => ({
      establecimientoId: f.establecimiento_id,
      nombre: f.establecimientos!.nombre,
      tipo: TIPO_LABEL[f.establecimientos!.tipo] ?? f.establecimientos!.tipo,
      emoji: f.establecimientos!.emoji ?? "🍽️",
    }));
}

export interface TransaccionRow {
  id: string;
  establecimientoId: string;
  establecimientoNombre: string;
  establecimientoEmoji: string;
  promoNombre: string | null;
  precioPagado: number;
  modalidad: string;
  createdAt: string;
  tieneEvaluacion: boolean;
}

export async function getHistorial(userId: string): Promise<TransaccionRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transacciones")
    .select("id, establecimiento_id, precio_pagado, modalidad, created_at, establecimientos(nombre, emoji), promos(nombre), evaluaciones(id)")
    .eq("comensal_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("getHistorial:", error);
    return [];
  }

  return data.map((t) => ({
    id: t.id,
    establecimientoId: t.establecimiento_id,
    establecimientoNombre: t.establecimientos?.nombre ?? "",
    establecimientoEmoji: t.establecimientos?.emoji ?? "🍽️",
    promoNombre: t.promos?.nombre ?? null,
    precioPagado: t.precio_pagado,
    modalidad: t.modalidad,
    createdAt: t.created_at,
    tieneEvaluacion: t.evaluaciones != null,
  }));
}

export async function getEvaluacionesPendientes(userId: string): Promise<TransaccionRow[]> {
  const historial = await getHistorial(userId);
  return historial.filter((t) => !t.tieneEvaluacion);
}

export interface EvaluacionPublicada {
  id: string;
  establecimientoNombre: string;
  establecimientoEmoji: string;
  estrellas: number;
  comentario: string | null;
  tags: string[];
  createdAt: string;
}

export async function getEvaluacionesPublicadas(userId: string): Promise<EvaluacionPublicada[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("evaluaciones")
    .select("id, estrellas, comentario, tags, created_at, establecimientos(nombre, emoji)")
    .eq("comensal_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("getEvaluacionesPublicadas:", error);
    return [];
  }

  return data.map((e) => ({
    id: e.id,
    establecimientoNombre: e.establecimientos?.nombre ?? "",
    establecimientoEmoji: e.establecimientos?.emoji ?? "🍽️",
    estrellas: e.estrellas,
    comentario: e.comentario,
    tags: e.tags,
    createdAt: e.created_at,
  }));
}
