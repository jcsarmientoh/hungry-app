"use client";

import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";

type EstablecimientoUpdate = Database["public"]["Tables"]["establecimientos"]["Update"];
type TipoPromo = Database["public"]["Enums"]["tipo_promo"];
type ModalidadConsumo = Database["public"]["Enums"]["modalidad_consumo"];
type PlanAnfitrion = Database["public"]["Enums"]["plan_anfitrion"];

// Establecimiento demo pre-sembrado ("La Cocina de Doña Rosa"). En un registro real de
// producción esto crearía un establecimiento nuevo y vacío; aquí, para tener un demo
// navegable de inmediato, el primer anfitrión que se registra "reclama" este negocio
// ya sembrado con platos, promos e historial.
const DEMO_ESTABLISHMENT_ID = "10000000-0000-0000-0000-000000000001";

export async function registrarAnfitrion(email: string, password: string, nombreNegocio: string) {
  const supabase = createClient();

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email, password });
  if (signUpError || !signUpData.user) return { error: signUpError };

  const userId = signUpData.user.id;

  // Intenta reclamar el negocio demo si nadie más lo ha reclamado todavía.
  const { data: claimed, error: claimError } = await supabase
    .from("establecimientos")
    .update({ owner_id: userId })
    .is("owner_id", null)
    .eq("id", DEMO_ESTABLISHMENT_ID)
    .select("id")
    .maybeSingle();

  if (claimError) return { error: claimError };

  if (!claimed) {
    // El demo ya tiene dueño — crea un establecimiento propio y vacío.
    const { error: createError } = await supabase.from("establecimientos").insert({
      owner_id: userId,
      nombre: nombreNegocio || "Mi negocio",
      tipo: "restaurante",
      plan_id: "gratuito",
    });
    if (createError) return { error: createError };
  }

  return { error: null };
}

export async function actualizarEstablecimiento(id: string, patch: EstablecimientoUpdate) {
  const supabase = createClient();
  const { error } = await supabase.from("establecimientos").update(patch).eq("id", id);
  if (error) console.error("actualizarEstablecimiento:", error);
  return { error };
}

export async function toggleAbierto(id: string, abierto: boolean) {
  return actualizarEstablecimiento(id, { abierto_ahora: abierto });
}

export async function togglePlatoDisponible(id: string, disponible: boolean) {
  const supabase = createClient();
  const { error } = await supabase.from("platos").update({ disponible }).eq("id", id);
  if (error) console.error("togglePlatoDisponible:", error);
  return { error };
}

export async function actualizarStockPlato(id: string, stock: number) {
  const supabase = createClient();
  const { error } = await supabase.from("platos").update({ stock }).eq("id", id);
  if (error) console.error("actualizarStockPlato:", error);
  return { error };
}

export async function crearPlato(params: {
  establecimientoId: string;
  categoria: string;
  nombre: string;
  descripcion: string;
  precio: number;
  precioOriginal: number;
  emoji?: string;
}) {
  const supabase = createClient();
  const { error } = await supabase.from("platos").insert({
    establecimiento_id: params.establecimientoId,
    categoria: params.categoria,
    nombre: params.nombre,
    descripcion: params.descripcion || null,
    precio: params.precio,
    precio_original: params.precioOriginal,
    emoji: params.emoji || "🍽️",
  });
  if (error) console.error("crearPlato:", error);
  return { error };
}

export async function togglePromoActiva(id: string, activa: boolean) {
  const supabase = createClient();
  const { error } = await supabase.from("promos").update({ activa }).eq("id", id);
  if (error) console.error("togglePromoActiva:", error);
  return { error };
}

export async function eliminarPromo(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("promos").delete().eq("id", id);
  if (error) console.error("eliminarPromo:", error);
  return { error };
}

export async function crearPromo(params: {
  establecimientoId: string;
  tipo: TipoPromo;
  nombre: string;
  precioOriginal: number;
  precioHungry: number;
  modalidad: ModalidadConsumo;
  valorEmpaque: number;
  soloPremium: boolean;
}) {
  const supabase = createClient();
  const { error } = await supabase.from("promos").insert({
    establecimiento_id: params.establecimientoId,
    tipo: params.tipo,
    nombre: params.nombre,
    precio_original: params.precioOriginal,
    precio_hungry: params.precioHungry,
    modalidad: params.modalidad,
    valor_empaque: params.valorEmpaque,
    solo_premium: params.soloPremium,
  });
  if (error) console.error("crearPromo:", error);
  return { error };
}

export async function cambiarPlan(establecimientoId: string, planId: string) {
  return actualizarEstablecimiento(establecimientoId, { plan_id: planId as PlanAnfitrion });
}

export async function confirmarPedidoQR(establecimientoId: string, codigoQr: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("transacciones")
    .select("id, precio_pagado, estado, promos(nombre), comensales(nombre)")
    .eq("establecimiento_id", establecimientoId)
    .eq("codigo_qr", codigoQr.trim())
    .maybeSingle();

  if (error || !data) return { error: error ?? new Error("Código QR no encontrado"), transaccion: null };
  if (data.estado !== "pendiente") return { error: new Error(`Esta transacción ya está en estado: ${data.estado}`), transaccion: null };

  return { error: null, transaccion: data };
}

export async function confirmarEntregaQR(transaccionId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("transacciones")
    .update({ estado: "confirmada", confirmada_at: new Date().toISOString() })
    .eq("id", transaccionId)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("confirmarEntregaQR:", error);
    return { error };
  }
  if (!data) return { error: new Error("No se pudo confirmar: la transacción no existe o no pertenece a tu negocio.") };
  return { error: null };
}

export async function subirFoto(establecimientoId: string, file: File) {
  const supabase = createClient();
  const path = `${establecimientoId}/${crypto.randomUUID()}-${file.name}`;

  const { error: uploadError } = await supabase.storage.from("establecimiento-fotos").upload(path, file);
  if (uploadError) return { error: uploadError };

  const { data: publicUrlData } = supabase.storage.from("establecimiento-fotos").getPublicUrl(path);

  const { error: insertError } = await supabase.from("establecimiento_fotos").insert({
    establecimiento_id: establecimientoId,
    url: publicUrlData.publicUrl,
    estado: "pendiente",
  });
  if (insertError) {
    await supabase.storage.from("establecimiento-fotos").remove([path]);
    return { error: insertError };
  }

  return { error: null };
}

export async function eliminarFoto(id: string, path: string) {
  const supabase = createClient();
  if (path) await supabase.storage.from("establecimiento-fotos").remove([path]);
  const { error } = await supabase.from("establecimiento_fotos").delete().eq("id", id);
  if (error) console.error("eliminarFoto:", error);
  return { error };
}
