"use client";

import { createClient } from "@/lib/supabase/client";
import { TIPO_LABEL } from "@/lib/labels";

export interface ResultadoBusqueda {
  id: string;
  emoji: string;
  nombre: string;
  tipo: string;
  tags: string[];
  precio: string | null;
  abierto: boolean;
}

export interface FiltrosBusqueda {
  cocina?: string | null;
  tipoPromo?: string | null;
  modalidad?: string | null;
  presupuestoMax?: number | null;
}

export async function buscarEstablecimientos(texto: string, filtros: FiltrosBusqueda = {}): Promise<ResultadoBusqueda[]> {
  const supabase = createClient();

  let query = supabase
    .from("establecimientos")
    .select(
      "id, nombre, tipo, tipos_cocina, wifi, para_llevar, en_sitio, domicilio, activo, promos(precio_hungry, tipo, modalidad, activa)",
    )
    .eq("activo", true);

  if (texto.trim()) {
    query = query.or(`nombre.ilike.%${texto}%,descripcion.ilike.%${texto}%`);
  }
  if (filtros.cocina) {
    query = query.contains("tipos_cocina", [filtros.cocina]);
  }

  const { data, error } = await query.limit(20);

  if (error || !data) {
    console.error("buscarEstablecimientos:", error);
    return [];
  }

  // dedup: el join con promos puede repetir la fila del establecimiento por cada promo
  const vistos = new Map<string, (typeof data)[number]>();
  for (const row of data) {
    if (!vistos.has(row.id)) vistos.set(row.id, row);
  }

  let resultados = Array.from(vistos.values());

  if (filtros.tipoPromo) {
    resultados = resultados.filter((r) => r.promos?.some((p) => p.tipo === filtros.tipoPromo && p.activa));
  }
  if (filtros.modalidad === "En sitio") {
    resultados = resultados.filter((r) => r.en_sitio);
  } else if (filtros.modalidad === "Para llevar") {
    resultados = resultados.filter((r) => r.para_llevar);
  } else if (filtros.modalidad === "Domicilio") {
    resultados = resultados.filter((r) => r.domicilio);
  }
  if (filtros.presupuestoMax != null) {
    resultados = resultados.filter((r) => r.promos?.some((p) => p.precio_hungry <= filtros.presupuestoMax!));
  }

  return resultados.map((r) => {
    const tags: string[] = [...(r.tipos_cocina ?? [])];
    if (r.promos?.some((p) => p.activa)) tags.push("🔥 Promo activa");
    const precios = (r.promos ?? []).filter((p) => p.activa).map((p) => p.precio_hungry);
    return {
      id: r.id,
      emoji: "🍽️",
      nombre: r.nombre,
      tipo: TIPO_LABEL[r.tipo] ?? r.tipo,
      tags,
      precio: precios.length ? `Desde $${Math.min(...precios).toLocaleString("es-CO")}` : null,
      abierto: true,
    };
  });
}

export async function toggleFavorito(userId: string, establecimientoId: string, marcar: boolean) {
  const supabase = createClient();
  if (marcar) {
    const { error } = await supabase.from("favoritos").insert({ comensal_id: userId, establecimiento_id: establecimientoId });
    if (error) console.error("toggleFavorito(insert):", error);
  } else {
    const { error } = await supabase
      .from("favoritos")
      .delete()
      .eq("comensal_id", userId)
      .eq("establecimiento_id", establecimientoId);
    if (error) console.error("toggleFavorito(delete):", error);
  }
}

export async function esFavorito(userId: string, establecimientoId: string): Promise<boolean> {
  const supabase = createClient();
  const { data } = await supabase
    .from("favoritos")
    .select("comensal_id")
    .eq("comensal_id", userId)
    .eq("establecimiento_id", establecimientoId)
    .maybeSingle();
  return !!data;
}

export async function publicarEvaluacion(params: {
  transaccionId: string;
  comensalId: string;
  establecimientoId: string;
  estrellas: number;
  comentario: string;
  tags: string[];
}) {
  const supabase = createClient();
  const { error } = await supabase.from("evaluaciones").insert({
    transaccion_id: params.transaccionId,
    comensal_id: params.comensalId,
    establecimiento_id: params.establecimientoId,
    estrellas: params.estrellas,
    comentario: params.comentario || null,
    tags: params.tags,
  });
  if (error) console.error("publicarEvaluacion:", error);
  return { error };
}
